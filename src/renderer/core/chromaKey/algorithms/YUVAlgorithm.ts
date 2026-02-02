/**
 * YUV 色键算法
 *
 * YUV 颜色空间在色度处理上比 RGB 更直观，特别是对于品红色这样的特定颜色。
 * YUV 将亮度（Y）和色度（UV）分离，使得颜色匹配更加准确。
 */

import type { IChromaKeyAlgorithm, RGBColor, PixelProcessingResult } from '../../../../shared/types/spriteProcess.types';

export class YUVAlgorithm implements IChromaKeyAlgorithm {
  getName(): string {
    return 'YUV';
  }

  processPixel(
    r: number,
    g: number,
    b: number,
    a: number,
    targetColor: RGBColor,
    tolerance: number
  ): PixelProcessingResult {
    // 如果已经是完全透明，直接返回
    if (a === 0) {
      return { shouldRemove: true, alpha: 0 };
    }

    // 将 RGB 转换为 YUV
    const yuv = this.rgbToYuv(r, g, b);
    const targetYuv = this.rgbToYuv(targetColor.r, targetColor.g, targetColor.b);

    // 计算 YUV 颜色空间中的距离
    // 我们主要关注色度（UV）的差异，亮度（Y）可以有不同的容差
    const uDistance = Math.abs(yuv.u - targetYuv.u);
    const vDistance = Math.abs(yuv.v - targetYuv.v);

    // UV 平面的欧几里得距离
    const uvDistance = Math.sqrt(uDistance * uDistance + vDistance * vDistance);

    // 标准化容差到 0-1 范围
    const normalizedTolerance = tolerance / 255;

    // 如果 UV 距离在容差范围内，则认为匹配
    if (uvDistance <= normalizedTolerance) {
      // 计算边缘柔化
      const alpha = this.calculateFeatheredAlpha(uvDistance, normalizedTolerance);
      return { shouldRemove: true, alpha };
    }

    return { shouldRemove: false, alpha: a };
  }

  /**
   * RGB 转 YUV
   * Y: 亮度 (0-255)
   * U: 蓝色色度 (-112 to +112, 转换到 0-255)
   * V: 红色色度 (-157 to +157, 转换到 0-255)
   */
  private rgbToYuv(r: number, g: number, b: number): { y: number; u: number; v: number } {
    const y = 0.299 * r + 0.587 * g + 0.114 * b;
    const u = -0.14713 * r - 0.28886 * g + 0.436 * b;
    const v = 0.615 * r - 0.51499 * g - 0.10001 * b;

    return { y, u: u + 128, v: v + 128 };
  }

  /**
   * 计算边缘柔化的 alpha 值
   * 在容差边界处创建平滑过渡
   */
  private calculateFeatheredAlpha(distance: number, tolerance: number): number {
    // 在容差的 80%-100% 范围内创建过渡
    const featherStart = tolerance * 0.8;

    if (distance < featherStart) {
      // 完全在容差内，完全透明
      return 0;
    } else if (distance > tolerance) {
      // 超出容差，完全不透明
      return 255;
    } else {
      // 在过渡区域，线性插值
      const t = (distance - featherStart) / (tolerance - featherStart);
      return Math.round(t * 255);
    }
  }
}

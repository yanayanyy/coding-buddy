/**
 * HSL 色键算法
 *
 * HSL（色相、饱和度、亮度）颜色空间对于选择特定颜色范围非常直观。
 * 特别适合处理"品红色"这样的高饱和度颜色。
 */

import type { IChromaKeyAlgorithm, RGBColor, PixelProcessingResult } from '../../../../shared/types/spriteProcess.types';

export class HSLAlgorithm implements IChromaKeyAlgorithm {
  getName(): string {
    return 'HSL';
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

    // 将 RGB 转换为 HSL
    const hsl = this.rgbToHsl(r, g, b);
    const targetHsl = this.rgbToHsl(targetColor.r, targetColor.g, targetColor.b);

    // 计算色相差异（考虑环形，0° = 360°）
    let hueDiff = Math.abs(hsl.h - targetHsl.h);
    if (hueDiff > 180) {
      hueDiff = 360 - hueDiff;
    }

    // 计算饱和度和亮度差异
    const saturationDiff = Math.abs(hsl.s - targetHsl.s);
    const lightnessDiff = Math.abs(hsl.l - targetHsl.l);

    // 标准化容差
    const normalizedTolerance = tolerance / 255;

    // 色相容差（0-1，映射到 0-180 度）
    const hueTolerance = normalizedTolerance * 180;

    // 饱和度和亮度容差（0-1）
    const saturationTolerance = normalizedTolerance * 0.5; // 饱和度容差较小
    const lightnessTolerance = normalizedTolerance * 0.8; // 亮度容差较大

    // 检查是否在容差范围内
    if (
      hueDiff <= hueTolerance &&
      saturationDiff <= saturationTolerance &&
      lightnessDiff <= lightnessTolerance
    ) {
      // 计算边缘柔化
      const alpha = this.calculateFeatheredAlpha(
        hueDiff,
        saturationDiff,
        lightnessDiff,
        hueTolerance,
        saturationTolerance,
        lightnessTolerance
      );
      return { shouldRemove: true, alpha };
    }

    return { shouldRemove: false, alpha: a };
  }

  /**
   * RGB 转 HSL
   * H: 色相 (0-360)
   * S: 饱和度 (0-1)
   * L: 亮度 (0-1)
   */
  private rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
    const rNorm = r / 255;
    const gNorm = g / 255;
    const bNorm = b / 255;

    const max = Math.max(rNorm, gNorm, bNorm);
    const min = Math.min(rNorm, gNorm, bNorm);
    let h = 0;
    let s = 0;
    const l = (max + min) / 2;

    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

      switch (max) {
        case rNorm:
          h = ((gNorm - bNorm) / d + (gNorm < bNorm ? 6 : 0)) / 6;
          break;
        case gNorm:
          h = ((bNorm - rNorm) / d + 2) / 6;
          break;
        case bNorm:
          h = ((rNorm - gNorm) / d + 4) / 6;
          break;
      }

      h *= 360;
    }

    return { h, s, l };
  }

  /**
   * 计算边缘柔化的 alpha 值
   * 基于 HSL 三个维度的综合差异
   */
  private calculateFeatheredAlpha(
    hueDiff: number,
    saturationDiff: number,
    lightnessDiff: number,
    hueTolerance: number,
    saturationTolerance: number,
    lightnessTolerance: number
  ): number {
    // 计算每个维度的相对位置（0-1）
    const hueRatio = hueDiff / hueTolerance;
    const saturationRatio = saturationDiff / saturationTolerance;
    const lightnessRatio = lightnessDiff / lightnessTolerance;

    // 使用最大的比值作为整体距离
    const maxRatio = Math.max(hueRatio, saturationRatio, lightnessRatio);

    // 在 70%-100% 范围内创建过渡
    const featherStart = 0.7;

    if (maxRatio < featherStart) {
      return 0;
    } else if (maxRatio > 1) {
      return 255;
    } else {
      const t = (maxRatio - featherStart) / (1 - featherStart);
      return Math.round(t * 255);
    }
  }
}

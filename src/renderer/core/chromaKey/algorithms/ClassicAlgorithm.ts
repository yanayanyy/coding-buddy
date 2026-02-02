/**
 * Classic 色键算法
 *
 * 经典的 RGB 色键算法，与现有的品红色检测方法保持兼容。
 * 使用简单的 RGB 阈值检测，适合处理纯色背景。
 */

import type { IChromaKeyAlgorithm, RGBColor, PixelProcessingResult } from '../../../../shared/types/spriteProcess.types';

export class ClassicAlgorithm implements IChromaKeyAlgorithm {
  getName(): string {
    return 'Classic';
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

    // 计算每个通道的差异
    const rDiff = Math.abs(r - targetColor.r);
    const gDiff = Math.abs(g - targetColor.g);
    const bDiff = Math.abs(b - targetColor.b);

    // 检查是否在容差范围内
    if (
      rDiff <= tolerance &&
      gDiff <= tolerance &&
      bDiff <= tolerance
    ) {
      // 完全匹配，设为透明
      return { shouldRemove: true, alpha: 0 };
    }

    return { shouldRemove: false, alpha: a };
  }
}

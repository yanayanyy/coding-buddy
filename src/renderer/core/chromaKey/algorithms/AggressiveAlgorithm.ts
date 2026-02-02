/**
 * Aggressive 色键算法
 *
 * 激进的色键检测算法，适合处理 AI 生成的精灵图。
 * 使用更宽松的容差和智能边缘检测，能够更好地处理边缘抗锯齿。
 */

import type { IChromaKeyAlgorithm, RGBColor, PixelProcessingResult } from '../../../../shared/types/spriteProcess.types';

export class AggressiveAlgorithm implements IChromaKeyAlgorithm {
  getName(): string {
    return 'Aggressive';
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

    // 计算 RGB 欧几里得距离
    const distance = this.calculateColorDistance(r, g, b, targetColor);

    // 标准化容差（0-1）
    const normalizedTolerance = tolerance / 255;

    // 使用更宽松的容差（乘以 1.5 倍）
    const adjustedTolerance = normalizedTolerance * 1.5;

    // 检查是否在容差范围内
    if (distance <= adjustedTolerance) {
      // 计算边缘柔化（使用更长的过渡区域）
      const alpha = this.calculateFeatheredAlpha(distance, adjustedTolerance);
      return { shouldRemove: true, alpha };
    }

    return { shouldRemove: false, alpha: a };
  }

  /**
   * 计算两个 RGB 颜色之间的欧几里得距离（归一化到 0-1）
   */
  private calculateColorDistance(
    r: number,
    g: number,
    b: number,
    targetColor: RGBColor
  ): number {
    const rDiff = r - targetColor.r;
    const gDiff = g - targetColor.g;
    const bDiff = b - targetColor.b;

    // 欧几里得距离
    const distance = Math.sqrt(
      rDiff * rDiff + gDiff * gDiff + bDiff * bDiff
    );

    // 归一化到 0-1 范围（最大可能距离是 sqrt(255^2 * 3) ≈ 441.67）
    return distance / 441.67;
  }

  /**
   * 计算边缘柔化的 alpha 值
   * 使用更长的过渡区域（60%-100%）以获得更平滑的边缘
   */
  private calculateFeatheredAlpha(distance: number, tolerance: number): number {
    // 在容差的 60%-100% 范围内创建过渡
    const featherStart = tolerance * 0.6;

    if (distance < featherStart) {
      // 完全在容差内，完全透明
      return 0;
    } else if (distance > tolerance) {
      // 超出容差，完全不透明
      return 255;
    } else {
      // 在过渡区域，使用二次函数插值以获得更平滑的过渡
      const t = (distance - featherStart) / (tolerance - featherStart);
      // 使用 ease-in-out 曲线
      const easedT = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
      return Math.round(easedT * 255);
    }
  }
}

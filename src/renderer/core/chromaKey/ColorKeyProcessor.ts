/**
 * 色键处理器
 *
 * 负责将图像中的特定颜色（通常是背景色）替换为透明。
 * 支持多种色键算法，可以根据不同的精灵图类型选择最适合的算法。
 */

import type { ChromaKeyConfig, ChromaKeyAlgorithm } from '../../../shared/types/spriteProcess.types';
import { YUVAlgorithm } from './algorithms/YUVAlgorithm';
import { HSLAlgorithm } from './algorithms/HSLAlgorithm';
import { ClassicAlgorithm } from './algorithms/ClassicAlgorithm';
import { AggressiveAlgorithm } from './algorithms/AggressiveAlgorithm';
import type { IChromaKeyAlgorithm } from '../../../shared/types/spriteProcess.types';

export class ColorKeyProcessor {
  private algorithms: Map<ChromaKeyAlgorithm, IChromaKeyAlgorithm>;

  constructor() {
    // 初始化所有可用算法
    this.algorithms = new Map([
      ['yuv', new YUVAlgorithm()],
      ['hsl', new HSLAlgorithm()],
      ['classic', new ClassicAlgorithm()],
      ['aggressive', new AggressiveAlgorithm()],
    ]);
  }

  /**
   * 应用色键处理到 canvas
   * @param canvas 要处理的 canvas
   * @param config 色键配置
   */
  async apply(canvas: HTMLCanvasElement, config: ChromaKeyConfig): Promise<HTMLCanvasElement> {
    const ctx = canvas.getContext('2d')!;
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    // 获取指定的算法
    const algorithm = this.algorithms.get(config.algorithm);
    if (!algorithm) {
      throw new Error(`Unknown chroma key algorithm: ${config.algorithm}`);
    }

    // 处理每个像素
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const a = data[i + 3];

      const result = algorithm.processPixel(
        r,
        g,
        b,
        a,
        config.targetColor,
        config.tolerance
      );

      // 更新像素的 alpha 值
      data[i + 3] = result.alpha;
    }

    // 将处理后的图像数据放回 canvas
    ctx.putImageData(imageData, 0, 0);

    return canvas;
  }

  /**
   * 批量处理多个 canvas（用于预渲染）
   * @param canvases 要处理的 canvas 数组
   * @param config 色键配置
   */
  async applyBatch(
    canvases: HTMLCanvasElement[],
    config: ChromaKeyConfig
  ): Promise<HTMLCanvasElement[]> {
    const results: HTMLCanvasElement[] = [];

    for (const canvas of canvases) {
      const processed = await this.apply(canvas, config);
      results.push(processed);
    }

    return results;
  }

  /**
   * 获取所有可用的算法名称
   */
  getAvailableAlgorithms(): ChromaKeyAlgorithm[] {
    return Array.from(this.algorithms.keys());
  }

  /**
   * 获取算法的显示名称
   */
  getAlgorithmDisplayName(algorithm: ChromaKeyAlgorithm): string {
    const alg = this.algorithms.get(algorithm);
    return alg ? alg.getName() : algorithm;
  }
}

/**
 * 网格线移除处理器
 *
 * 移除 AI 工具生成的精灵图中的深色网格线。
 * 使用图像修复算法（inpainting）来填充网格线区域。
 */

import { GridDetector } from './GridDetector';
import type { GridRemovalConfig } from '../../../shared/types/spriteProcess.types';

export class GridRemovalProcessor {
  private detector: GridDetector;

  constructor() {
    this.detector = new GridDetector();
  }

  /**
   * 应用网格线移除到 canvas
   * @param canvas 要处理的 canvas
   * @param config 网格移除配置
   */
  async apply(canvas: HTMLCanvasElement, config: GridRemovalConfig): Promise<HTMLCanvasElement> {
    if (!config.enabled) {
      return canvas;
    }

    const ctx = canvas.getContext('2d')!;
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

    // 检测网格线
    const detectionResult = this.detector.detect(imageData, config);

    if (!detectionResult.hasGrid) {
      // 没有检测到网格线，直接返回
      return canvas;
    }

    // 移除网格线
    this.removeGrid(imageData, detectionResult, config);

    // 将处理后的图像数据放回 canvas
    ctx.putImageData(imageData, 0, 0);

    return canvas;
  }

  /**
   * 移除检测到的网格线
   */
  private removeGrid(
    imageData: ImageData,
    detectionResult: ReturnType<GridDetector['detect']>,
    config: GridRemovalConfig
  ): void {
    const width = imageData.width;
    const height = imageData.height;
    const data = imageData.data;

    const gridType = config.gridType ?? 'auto';

    // 根据网格类型移除
    if (gridType === 'auto' || gridType === 'horizontal' || gridType === 'both') {
      for (const y of detectionResult.horizontalLines) {
        this.removeHorizontalLine(data, width, y, detectionResult.averageLineWidth);
      }
    }

    if (gridType === 'auto' || gridType === 'vertical' || gridType === 'both') {
      for (const x of detectionResult.verticalLines) {
        this.removeVerticalLine(data, width, x, detectionResult.averageLineWidth);
      }
    }
  }

  /**
   * 移除单条水平网格线
   */
  private removeHorizontalLine(
    data: Uint8ClampedArray,
    width: number,
    y: number,
    lineWidth: number
  ): void {
    const halfWidth = Math.ceil(lineWidth / 2);

    for (let offset = -halfWidth; offset <= halfWidth; offset++) {
      const targetY = y + offset;
      if (targetY < 0 || targetY * width >= data.length / 4) continue;

      // 对每一行进行修复（使用上下相邻像素的平均值）
      for (let x = 0; x < width; x++) {
        const targetIdx = (targetY * width + x) * 4;

        // 获取上下相邻像素
        const topY = Math.max(0, targetY - lineWidth);
        const bottomY = Math.min(Math.floor(data.length / 4 / width) - 1, targetY + lineWidth);

        const topIdx = (topY * width + x) * 4;
        const bottomIdx = (bottomY * width + x) * 4;

        // 计算平均值
        for (let c = 0; c < 4; c++) {
          data[targetIdx + c] = Math.round((data[topIdx + c] + data[bottomIdx + c]) / 2);
        }
      }
    }
  }

  /**
   * 移除单条垂直网格线
   */
  private removeVerticalLine(
    data: Uint8ClampedArray,
    width: number,
    x: number,
    lineWidth: number
  ): void {
    const height = data.length / 4 / width;
    const halfWidth = Math.ceil(lineWidth / 2);

    for (let offset = -halfWidth; offset <= halfWidth; offset++) {
      const targetX = x + offset;
      if (targetX < 0 || targetX >= width) continue;

      // 对每一列进行修复（使用左右相邻像素的平均值）
      for (let y = 0; y < height; y++) {
        const targetIdx = (y * width + targetX) * 4;

        // 获取左右相邻像素
        const leftX = Math.max(0, targetX - lineWidth);
        const rightX = Math.min(width - 1, targetX + lineWidth);

        const leftIdx = (y * width + leftX) * 4;
        const rightIdx = (y * width + rightX) * 4;

        // 计算平均值
        for (let c = 0; c < 4; c++) {
          data[targetIdx + c] = Math.round((data[leftIdx + c] + data[rightIdx + c]) / 2);
        }
      }
    }
  }
}

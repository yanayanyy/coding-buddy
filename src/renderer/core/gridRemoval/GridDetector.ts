/**
 * 网格检测器
 *
 * 用于检测精灵图中是否存在 AI 工具生成的网格线。
 * 通过分析图像的水平和垂直边缘来识别网格模式。
 */

import type { GridDetectionResult, GridRemovalConfig } from '../../../shared/types/spriteProcess.types';

export class GridDetector {
  /**
   * 检测图像中是否存在网格线
   * @param imageData 图像数据
   * @param config 网格移除配置
   */
  detect(imageData: ImageData, config: GridRemovalConfig): GridDetectionResult {
    const width = imageData.width;
    const height = imageData.height;
    const data = imageData.data;

    // 检测水平和垂直边缘
    const horizontalEdges = this.detectHorizontalLines(data, width, height, config);
    const verticalEdges = this.detectVerticalLines(data, width, height, config);

    // 如果没有检测到边缘，返回无网格
    if (horizontalEdges.length === 0 && verticalEdges.length === 0) {
      return {
        hasGrid: false,
        horizontalLines: [],
        verticalLines: [],
        averageLineWidth: 0,
      };
    }

    // 计算平均网格线宽度
    const allLines = [...horizontalEdges, ...verticalEdges];
    const averageLineWidth =
      allLines.reduce((sum, line) => sum + line.width, 0) / allLines.length;

    return {
      hasGrid: true,
      horizontalLines: horizontalEdges.map((line) => line.position),
      verticalLines: verticalEdges.map((line) => line.position),
      averageLineWidth,
    };
  }

  /**
   * 检测水平网格线
   */
  private detectHorizontalLines(
    data: Uint8ClampedArray,
    width: number,
    height: number,
    config: GridRemovalConfig
  ): Array<{ position: number; width: number }> {
    const lines: Array<{ position: number; width: number }> = [];
    const threshold = config.threshold ?? 30;
    const maxLineWidth = config.maxLineWidth ?? 10;

    // 逐行扫描
    for (let y = 0; y < height; y++) {
      let darkPixelCount = 0;

      // 检查这一行是否有深色像素（可能是网格线）
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4;
        const brightness = (data[idx] + data[idx + 1] + data[idx + 2]) / 3;

        if (brightness < threshold) {
          darkPixelCount++;
        }
      }

      // 如果深色像素超过一定比例，认为是网格线
      const darkPixelRatio = darkPixelCount / width;
      if (darkPixelRatio > 0.8) {
        // 检查是否与上一行合并（同一网格线）
        if (lines.length > 0 && lines[lines.length - 1].position === y - 1) {
          lines[lines.length - 1].width++;
        } else if (lines.length === 0 || y - lines[lines.length - 1].position > maxLineWidth) {
          // 新的网格线
          lines.push({ position: y, width: 1 });
        }
      }
    }

    return lines;
  }

  /**
   * 检测垂直网格线
   */
  private detectVerticalLines(
    data: Uint8ClampedArray,
    width: number,
    height: number,
    config: GridRemovalConfig
  ): Array<{ position: number; width: number }> {
    const lines: Array<{ position: number; width: number }> = [];
    const threshold = config.threshold ?? 30;
    const maxLineWidth = config.maxLineWidth ?? 10;

    // 逐列扫描
    for (let x = 0; x < width; x++) {
      let darkPixelCount = 0;

      // 检查这一列是否有深色像素（可能是网格线）
      for (let y = 0; y < height; y++) {
        const idx = (y * width + x) * 4;
        const brightness = (data[idx] + data[idx + 1] + data[idx + 2]) / 3;

        if (brightness < threshold) {
          darkPixelCount++;
        }
      }

      // 如果深色像素超过一定比例，认为是网格线
      const darkPixelRatio = darkPixelCount / height;
      if (darkPixelRatio > 0.8) {
        // 检查是否与上一列合并（同一网格线）
        if (lines.length > 0 && lines[lines.length - 1].position === x - 1) {
          lines[lines.length - 1].width++;
        } else if (lines.length === 0 || x - lines[lines.length - 1].position > maxLineWidth) {
          // 新的网格线
          lines.push({ position: x, width: 1 });
        }
      }
    }

    return lines;
  }
}

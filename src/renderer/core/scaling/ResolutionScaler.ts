/**
 * 分辨率适配器
 *
 * 支持将精灵图缩放到目标分辨率，同时保持高质量。
 * 支持多种缩放质量选项和宽高比保持。
 */

import type { ResolutionConfig, ScalingResult } from '../../../shared/types/spriteProcess.types';

export class ResolutionScaler {
  /**
   * 缩放 canvas 到目标分辨率
   * @param canvas 要缩放的 canvas
   * @param config 分辨率配置
   */
  async scale(canvas: HTMLCanvasElement, config: ResolutionConfig): Promise<HTMLCanvasElement> {
    const currentWidth = canvas.width;
    const currentHeight = canvas.height;

    // 计算目标尺寸
    const targetWidth = config.targetWidth === 0 ? currentWidth : config.targetWidth;
    let targetHeight = config.targetHeight === 0 ? currentHeight : config.targetHeight;

    // 如果需要保持宽高比
    if (config.maintainAspectRatio !== false && config.targetWidth > 0 && config.targetHeight > 0) {
      const aspectRatio = currentWidth / currentHeight;
      const targetAspectRatio = targetWidth / targetHeight;

      if (Math.abs(aspectRatio - targetAspectRatio) > 0.01) {
        // 调整高度以匹配宽高比
        targetHeight = Math.round(targetWidth / aspectRatio);
      }
    } else if (config.targetHeight === 0) {
      // 根据宽度计算高度（保持宽高比）
      const aspectRatio = currentWidth / currentHeight;
      targetHeight = Math.round(targetWidth / aspectRatio);
    } else if (config.targetWidth === 0) {
      // 根据高度计算宽度（保持宽高比）
      const aspectRatio = currentWidth / currentHeight;
      return this.scale(canvas, { ...config, targetWidth: Math.round(targetHeight * aspectRatio) });
    }

    // 如果尺寸相同，无需缩放
    if (targetWidth === currentWidth && targetHeight === currentHeight) {
      return canvas;
    }

    // 创建新的 canvas
    const scaledCanvas = document.createElement('canvas');
    scaledCanvas.width = targetWidth;
    scaledCanvas.height = targetHeight;
    const ctx = scaledCanvas.getContext('2d')!;

    // 根据质量选择缩放算法
    const smoothingQuality = this.getSmoothingQuality(config.quality);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = smoothingQuality;

    // 优化：对于缩小操作，使用最高质量
    // 这是参考 Confirmo.app 的做法
    if (targetWidth < currentWidth || targetHeight < currentHeight) {
      // 缩小：使用最高质量
      ctx.imageSmoothingQuality = 'high';
    }

    // 执行缩放
    ctx.drawImage(canvas, 0, 0, targetWidth, targetHeight);

    return scaledCanvas;
  }

  /**
   * 批量缩放多个 canvas
   * @param canvases 要缩放的 canvas 数组
   * @param config 分辨率配置
   */
  async scaleBatch(
    canvases: HTMLCanvasElement[],
    config: ResolutionConfig
  ): Promise<HTMLCanvasElement[]> {
    const results: HTMLCanvasElement[] = [];

    for (const canvas of canvases) {
      const scaled = await this.scale(canvas, config);
      results.push(scaled);
    }

    return results;
  }

  /**
   * 计算缩放比例
   */
  calculateScaleRatio(
    originalWidth: number,
    originalHeight: number,
    config: ResolutionConfig
  ): number {
    const targetWidth = config.targetWidth === 0 ? originalWidth : config.targetWidth;
    const targetHeight = config.targetHeight === 0 ? originalHeight : config.targetHeight;

    const scaleX = targetWidth / originalWidth;
    const scaleY = targetHeight / originalHeight;

    // 使用较大的缩放比例（保持宽高比）
    return Math.max(scaleX, scaleY);
  }

  /**
   * 根据质量配置获取平滑质量
   */
  private getSmoothingQuality(quality: ResolutionConfig['quality']): ImageSmoothingQuality {
    switch (quality) {
      case 'low':
        return 'low';
      case 'medium':
        return 'medium';
      case 'high':
        return 'high';
      default:
        return 'high';
    }
  }

  /**
   * 检查是否需要缩放
   */
  needsScaling(canvas: HTMLCanvasElement, config: ResolutionConfig): boolean {
    const currentWidth = canvas.width;
    const currentHeight = canvas.height;

    const targetWidth = config.targetWidth === 0 ? currentWidth : config.targetWidth;
    const targetHeight = config.targetHeight === 0 ? currentHeight : config.targetHeight;

    return targetWidth !== currentWidth || targetHeight !== currentHeight;
  }
}

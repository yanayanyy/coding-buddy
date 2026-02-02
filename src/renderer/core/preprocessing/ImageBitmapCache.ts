/**
 * ImageBitmap 预渲染缓存
 *
 * 使用 LRU 缓存策略预渲染精灵图为 ImageBitmap。
 * ImageBitmap 比普通的 Canvas/Texture 性能更好，适合频繁切换的场景。
 */

import type { BitmapCacheMode, OptimizationConfig } from '../../../shared/types/spriteProcess.types';

interface CacheEntry {
  bitmap: ImageBitmap;
  lastAccess: number;
  size: number;
  frameIndex: number;
}

export class ImageBitmapCache {
  private cache: Map<string, CacheEntry>;
  private maxSize: number; // MB
  private currentSize: number; // bytes
  private mode: BitmapCacheMode;
  private enabled: boolean;

  constructor(config: OptimizationConfig) {
    this.cache = new Map();
    this.maxSize = (config.cacheSizeLimit ?? 100) * 1024 * 1024; // 转换为字节
    this.currentSize = 0;
    this.mode = config.bitmapMode;
    this.enabled = config.useImageBitmap && this.isImageBitmapSupported();
  }

  /**
   * 预渲染帧为 ImageBitmap
   * @param canvas 要预渲染的 canvas
   * @param frameIndex 帧索引
   * @param animationName 动画名称（用于 currentAnimation 模式）
   */
  async prerenderFrame(
    canvas: HTMLCanvasElement,
    frameIndex: number,
    animationName?: string
  ): Promise<ImageBitmap | null> {
    if (!this.enabled) {
      return null;
    }

    // 检查是否应该缓存此帧
    if (!this.shouldCache(animationName)) {
      return null;
    }

    // 生成缓存键
    const key = this.generateKey(frameIndex, animationName);

    // 检查是否已缓存
    const existing = this.cache.get(key);
    if (existing) {
      // 更新访问时间
      existing.lastAccess = Date.now();
      return existing.bitmap;
    }

    // 创建 ImageBitmap
    const bitmap = await createImageBitmap(canvas);

    // 计算大小（估算）
    const size = this.estimateSize(bitmap);

    // 检查是否有足够空间
    if (this.currentSize + size > this.maxSize) {
      this.evictLRU(size);
    }

    // 添加到缓存
    this.cache.set(key, {
      bitmap,
      lastAccess: Date.now(),
      size,
      frameIndex,
    });

    this.currentSize += size;

    return bitmap;
  }

  /**
   * 批量预渲染帧
   * @param canvases 要预渲染的 canvas 数组
   * @param startFrame 起始帧索引
   * @param animationName 动画名称
   */
  async prerenderBatch(
    canvases: HTMLCanvasElement[],
    startFrame: number,
    animationName?: string
  ): Promise<(ImageBitmap | null)[]> {
    const results: (ImageBitmap | null)[] = [];

    for (let i = 0; i < canvases.length; i++) {
      const bitmap = await this.prerenderFrame(canvases[i], startFrame + i, animationName);
      results.push(bitmap);
    }

    return results;
  }

  /**
   * 获取缓存的 ImageBitmap
   * @param frameIndex 帧索引
   * @param animationName 动画名称
   */
  get(frameIndex: number, animationName?: string): ImageBitmap | null {
    if (!this.enabled) {
      return null;
    }

    const key = this.generateKey(frameIndex, animationName);
    const entry = this.cache.get(key);

    if (entry) {
      // 更新访问时间
      entry.lastAccess = Date.now();
      return entry.bitmap;
    }

    return null;
  }

  /**
   * 清除当前动画的缓存（用于 currentAnimation 模式）
   * @param animationName 动画名称
   */
  clearAnimation(animationName: string): void {
    if (this.mode !== 'currentAnimation') {
      return;
    }

    const keysToDelete: string[] = [];

    for (const [key] of this.cache) {
      if (key.startsWith(`${animationName}-`)) {
        keysToDelete.push(key);
      }
    }

    for (const key of keysToDelete) {
      const entry = this.cache.get(key);
      if (entry) {
        this.currentSize -= entry.size;
        entry.bitmap.close();
        this.cache.delete(key);
      }
    }
  }

  /**
   * 清除所有缓存
   */
  clear(): void {
    for (const entry of this.cache.values()) {
      entry.bitmap.close();
    }

    this.cache.clear();
    this.currentSize = 0;
  }

  /**
   * 获取缓存统计信息
   */
  getStats(): {
    size: number;
    count: number;
    maxSize: number;
    usagePercentage: number;
  } {
    return {
      size: this.currentSize,
      count: this.cache.size,
      maxSize: this.maxSize,
      usagePercentage: (this.currentSize / this.maxSize) * 100,
    };
  }

  /**
   * 检查 ImageBitmap 是否受支持
   */
  private isImageBitmapSupported(): boolean {
    return typeof createImageBitmap === 'function';
  }

  /**
   * 判断是否应该缓存此帧
   */
  private shouldCache(animationName?: string): boolean {
    switch (this.mode) {
      case 'all':
        return true;
      case 'currentAnimation':
        return animationName !== undefined;
      case 'none':
        return false;
      default:
        return true;
    }
  }

  /**
   * 生成缓存键
   */
  private generateKey(frameIndex: number, animationName?: string): string {
    if (animationName && this.mode === 'currentAnimation') {
      return `${animationName}-${frameIndex}`;
    }
    return `frame-${frameIndex}`;
  }

  /**
   * 估算 ImageBitmap 的大小
   */
  private estimateSize(bitmap: ImageBitmap): number {
    // 估算：width * height * 4 bytes (RGBA)
    return bitmap.width * bitmap.height * 4;
  }

  /**
   * 使用 LRU 策略驱逐缓存
   */
  private evictLRU(requiredSpace: number): void {
    // 按访问时间排序
    const entries = Array.from(this.cache.entries()).sort(
      (a, b) => a[1].lastAccess - b[1].lastAccess
    );

    let freedSpace = 0;

    for (const [key, entry] of entries) {
      if (freedSpace >= requiredSpace) {
        break;
      }

      this.currentSize -= entry.size;
      entry.bitmap.close();
      this.cache.delete(key);
      freedSpace += entry.size;
    }
  }
}

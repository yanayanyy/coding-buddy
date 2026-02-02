import { Texture, Assets } from 'pixi.js';
import type { SpriteProcessingConfig } from '../../shared/types/spriteProcess.types';
import { ColorKeyProcessor } from './chromaKey/ColorKeyProcessor';
import { GridRemovalProcessor } from './gridRemoval/GridRemovalProcessor';
import { ResolutionScaler } from './scaling/ResolutionScaler';

interface SpriteSheetConfig {
  width: number;
  height: number;
  rows: number;
  cols: number;
}

/**
 * TextureManager - 纹理管理器
 *
 * 职责：
 * - 加载雪碧图并预处理（品红色背景透明化）
 * - 将雪碧图分割为独立的纹理帧
 * - 缓存纹理，避免重复加载
 *
 * 使用单例模式，全局唯一实例
 */
class TextureManager {
  private static instance: TextureManager;
  private textureCache: Map<string, Texture[]>;

  private constructor() {
    this.textureCache = new Map();
  }

  /**
   * 获取单例实例
   */
  static getInstance(): TextureManager {
    if (!TextureManager.instance) {
      TextureManager.instance = new TextureManager();
    }
    return TextureManager.instance;
  }

  /**
   * 加载并预处理雪碧图
   *
   * @param url - 雪碧图文件路径
   * @param config - 雪碧图配置（尺寸、行列数）
   * @param processingConfig - 可选的精灵图处理配置
   * @returns 纹理帧数组
   */
  async loadSpriteSheet(
    url: string,
    config: SpriteSheetConfig,
    processingConfig?: SpriteProcessingConfig
  ): Promise<Texture[]> {
    // 1. 检查缓存
    const cacheKey = url + '-' + JSON.stringify(config) + '-' + JSON.stringify(processingConfig || {});
    if (this.textureCache.has(cacheKey)) {
      console.log('[TextureManager] 使用缓存的纹理: ' + cacheKey);
      return this.textureCache.get(cacheKey)!;
    }

    console.log('[TextureManager] 加载雪碧图: ' + url);

    try {
      // 2. 加载图片 - 使用兼容的方式
      const texture = await Assets.load(url) as Texture;

      // 3. 获取图片源
      const image = new Image();
      image.src = url;
      await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = reject;
      });

      // 4. 使用新的处理流程（如果提供了配置）或旧方法
      const processedCanvas = processingConfig
        ? await this.processSpriteSheet(image, processingConfig)
        : this.processMagentaBackground(image);

      // 5. 分割为帧数组
      const frames = this.sliceIntoFrames(processedCanvas, config);

      console.log('[TextureManager] 成功加载 ' + frames.length + ' 帧');

      // 6. 缓存结果
      this.textureCache.set(cacheKey, frames);

      return frames;
    } catch (error) {
      console.error('[TextureManager] 加载失败: ' + url, error);
      throw error;
    }
  }

  /**
   * 使用新的精灵图处理流程
   *
   * @param image - 源图片
   * @param processingConfig - 处理配置
   * @returns 处理后的 Canvas
   */
  private async processSpriteSheet(
    image: HTMLImageElement,
    processingConfig: SpriteProcessingConfig
  ): Promise<HTMLCanvasElement> {
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(image, 0, 0);

    // 1. 色键处理
    if (processingConfig.chromaKey) {
      const processor = new ColorKeyProcessor();
      await processor.apply(canvas, processingConfig.chromaKey);
    }

    // 2. 网格线移除
    if (processingConfig.gridRemoval?.enabled) {
      const remover = new GridRemovalProcessor();
      await remover.apply(canvas, processingConfig.gridRemoval);
    }

    // 3. 分辨率适配
    if (processingConfig.resolution) {
      const scaler = new ResolutionScaler();
      if (scaler.needsScaling(canvas, processingConfig.resolution)) {
        const scaledCanvas = await scaler.scale(canvas, processingConfig.resolution);
        return scaledCanvas;
      }
    }

    return canvas;
  }

  /**
   * 品红色背景处理
   *
   * 将纯品红色 (255, 0, 255) 的像素设为完全透明
   * 使用极其激进的阈值，确保去除所有品红色像素
   *
   * @param img - 源图片
   * @returns 处理后的 Canvas
   */
  private processMagentaBackground(img: HTMLImageElement): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d')!;

    // 启用高质量图像平滑
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // 绘制原始图片
    ctx.drawImage(img, 0, 0);

    // 获取像素数据
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    let removedCount = 0;
    let checkedCount = 0;

    // 使用极其宽松的阈值 - 只要有点品红色倾向就去除
    const MIN_RED = 120;      // 非常宽容
    const MIN_BLUE = 120;     // 非常宽容
    const MAX_GREEN = 100;    // 允许更多绿色
    const MIN_RB_SUM = 200;  // 红蓝总和最低要求

    // 边缘羽化缓冲区 - 存储需要羽化的像素
    const featherPixels: Array<{index: number, alpha: number}> = [];

    // 检查是否为品红色（使用极度宽松的阈值）
    function isMagenta(r: number, g: number, b: number): boolean {
      // 只要是偏紫/偏红的颜色就去掉
      const rbSum = r + b;
      const isPurple = r > g * 1.5 && b > g * 1.5; // 红蓝都比绿色高很多
      const isMagentaRange = r > 120 && b > 120 && g < 120; // 在品红色范围内

      return isPurple || isMagentaRange;
    }

    // 遍历所有像素
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const a = data[i + 3];

      // 只处理不透明的像素
      if (a > 0) {
        checkedCount++;
        if (isMagenta(r, g, b)) {
          data[i + 3] = 0; // Alpha = 0 (完全透明)
          removedCount++;
        }
      }
    }

    console.log('[TextureManager] 品红色背景处理:', {
      totalPixels: checkedCount,
      removedCount,
      percentage: ((removedCount / checkedCount) * 100).toFixed(2) + '%'
    });

    // 将处理后的像素数据放回 Canvas
    ctx.putImageData(imageData, 0, 0);

    return canvas;
  }

  /**
   * 分割纹理为帧数组
   *
   * 直接从处理后的 canvas 创建每个帧的纹理
   * 确保 PixiJS 使用处理后的像素数据
   *
   * @param canvas - 处理后的 canvas
   * @param config - 雪碧图配置
   * @returns 纹理帧数组
   */
  private sliceIntoFrames(
    canvas: HTMLCanvasElement,
    config: SpriteSheetConfig
  ): Texture[] {
    const frames: Texture[] = [];
    const frameWidth = canvas.width / config.cols;
    const frameHeight = canvas.height / config.rows;

    for (let row = 0; row < config.rows; row++) {
      for (let col = 0; col < config.cols; col++) {
        // 为每一帧创建一个独立的 canvas
        const frameCanvas = document.createElement('canvas');
        frameCanvas.width = frameWidth;
        frameCanvas.height = frameHeight;
        const frameCtx = frameCanvas.getContext('2d')!;

        // 启用高质量图像平滑
        frameCtx.imageSmoothingEnabled = true;
        frameCtx.imageSmoothingQuality = 'high';

        // 从处理后的 canvas 复制对应帧的区域
        frameCtx.drawImage(
          canvas,
          col * frameWidth,  // 源 x
          row * frameHeight, // 源 y
          frameWidth,        // 源宽度
          frameHeight,       // 源高度
          0,                 // 目标 x
          0,                 // 目标 y
          frameWidth,        // 目标宽度
          frameHeight        // 目标高度
        );

        // 从独立的 canvas 创建纹理，使用最高质量设置
        const texture = Texture.from(frameCanvas);

        // PixiJS v8 设置纹理缩放模式
        texture.scaleMode = 'linear';

        frames.push(texture);
      }
    }

    return frames;
  }

  /**
   * 获取缓存的纹理（按状态）
   *
   * @param stateKey - 状态键（如 'IDLE', 'CODING' 等）
   * @returns 纹理数组或 null
   */
  getTextures(stateKey: string): Texture[] | null {
    // 简化的实现，可以根据需要扩展
    for (const [key, textures] of this.textureCache.entries()) {
      if (key.includes(stateKey)) {
        return textures;
      }
    }
    return null;
  }

  /**
   * 清理缓存
   */
  clearCache(): void {
    console.log('[TextureManager] 清理纹理缓存');
    this.textureCache.clear();
  }
}

export { TextureManager };
export type { SpriteSheetConfig };

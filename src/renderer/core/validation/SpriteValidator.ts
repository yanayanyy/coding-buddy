/**
 * 精灵图验证器
 *
 * 验证角色包配置和精灵图的合法性，提供详细的错误报告。
 * 帮助用户在开发阶段快速发现配置问题。
 */

import type { CharacterConfig } from '../../../shared/types/character.types';
import type { SpriteProcessingConfig, ValidationError, ValidationReport } from '../../../shared/types/spriteProcess.types';

export class SpriteValidator {
  /**
   * 验证完整的角色配置
   * @param config 角色配置
   * @param spriteSheetImage 精灵图图片（可选）
   */
  validate(
    config: CharacterConfig,
    spriteSheetImage?: HTMLImageElement
  ): ValidationReport {
    const errors: ValidationError[] = [];
    const enabledFeatures: string[] = [];

    // 1. 验证基础配置
    this.validateMeta(config.meta, errors);
    this.validateSpriteSheet(config.spriteSheet, errors);
    this.validateAnimations(config.animations, config.spriteSheet, errors);

    // 2. 如果有处理配置，验证它
    if (config.processing) {
      enabledFeatures.push('advanced-processing');
      this.validateProcessingConfig(config.processing, errors, enabledFeatures);

      // 如果有精灵图，验证图片尺寸
      if (spriteSheetImage) {
        this.validateImageDimensions(spriteSheetImage, config.spriteSheet, config.processing, errors);
      }
    }

    // 3. 生成报告
    const valid = errors.filter((e) => e.level === 'error').length === 0;

    return {
      valid,
      errors,
      summary: {
        schemaVersion: config.meta.schemaVersion,
        hasAdvancedFeatures: enabledFeatures.length > 0,
        enabledFeatures,
      },
    };
  }

  /**
   * 验证元数据配置
   */
  private validateMeta(meta: CharacterConfig['meta'], errors: ValidationError[]): void {
    if (!meta.name || meta.name.trim() === '') {
      errors.push({
        code: 'INVALID_META_NAME',
        level: 'error',
        field: 'meta.name',
        message: '角色名称不能为空',
        suggestion: '提供一个描述性的角色名称',
      });
    }

    if (!meta.author || meta.author.trim() === '') {
      errors.push({
        code: 'INVALID_META_AUTHOR',
        level: 'warning',
        field: 'meta.author',
        message: '缺少作者信息',
        suggestion: '添加作者信息以便识别',
      });
    }

    if (meta.framerate < 1 || meta.framerate > 120) {
      errors.push({
        code: 'INVALID_FRAMERATE',
        level: 'error',
        field: 'meta.framerate',
        message: `帧率无效: ${meta.framerate}，应该介于 1-120 之间`,
        suggestion: '推荐使用 60 或 30',
      });
    }

    if (!['2d', '2.5d'].includes(meta.renderType)) {
      errors.push({
        code: 'INVALID_RENDER_TYPE',
        level: 'error',
        field: 'meta.renderType',
        message: `无效的渲染类型: ${meta.renderType}`,
        suggestion: '使用 "2d" 或 "2.5d"',
      });
    }
  }

  /**
   * 验证精灵图配置
   */
  private validateSpriteSheet(
    spriteSheet: CharacterConfig['spriteSheet'],
    errors: ValidationError[]
  ): void {
    const expectedFrames = spriteSheet.rows * spriteSheet.cols;

    if (spriteSheet.totalFrames !== expectedFrames) {
      errors.push({
        code: 'FRAME_COUNT_MISMATCH',
        level: 'error',
        field: 'spriteSheet.totalFrames',
        message: `总帧数不匹配: 配置为 ${spriteSheet.totalFrames}，但根据行列数 (${spriteSheet.rows}x${spriteSheet.cols}) 应为 ${expectedFrames}`,
        suggestion: `将 totalFrames 设置为 ${expectedFrames}，或调整 rows 和 cols`,
      });
    }

    if (spriteSheet.totalFrames <= 0) {
      errors.push({
        code: 'INVALID_FRAME_COUNT',
        level: 'error',
        field: 'spriteSheet.totalFrames',
        message: `总帧数必须大于 0`,
        suggestion: '检查精灵图的行数和列数配置',
      });
    }

    // 计算单帧尺寸
    const frameWidth = spriteSheet.width / spriteSheet.cols;
    const frameHeight = spriteSheet.height / spriteSheet.rows;

    if (frameWidth <= 0 || frameHeight <= 0) {
      errors.push({
        code: 'INVALID_FRAME_DIMENSIONS',
        level: 'error',
        field: 'spriteSheet',
        message: `无效的单帧尺寸: ${frameWidth}x${frameHeight}`,
        suggestion: '检查 width、height、rows、cols 的配置',
      });
    }
  }

  /**
   * 验证动画配置
   */
  private validateAnimations(
    animations: CharacterConfig['animations'],
    spriteSheet: CharacterConfig['spriteSheet'],
    errors: ValidationError[]
  ): void {
    const animationNames = Object.keys(animations);

    if (animationNames.length === 0) {
      errors.push({
        code: 'NO_ANIMATIONS',
        level: 'error',
        field: 'animations',
        message: '没有定义任何动画',
        suggestion: '至少需要定义一个动画状态（如 "idle"）',
      });
      return;
    }

    // 检查必需的动画状态
    const requiredStates = ['idle'];
    const missingStates = requiredStates.filter((state) => !animations[state]);
    if (missingStates.length > 0) {
      errors.push({
        code: 'MISSING_REQUIRED_STATES',
        level: 'warning',
        field: 'animations',
        message: `缺少推荐的动画状态: ${missingStates.join(', ')}`,
        suggestion: '添加这些动画状态以获得更好的体验',
      });
    }

    // 验证每个动画
    for (const [state, anim] of Object.entries(animations)) {
      if (anim.startFrame < 0 || anim.startFrame >= spriteSheet.totalFrames) {
        errors.push({
          code: 'INVALID_START_FRAME',
          level: 'error',
          field: `animations.${state}.startFrame`,
          message: `起始帧无效: ${anim.startFrame}，应该在 0-${spriteSheet.totalFrames - 1} 之间`,
          suggestion: '检查动画的起始帧配置',
        });
      }

      if (anim.endFrame < 0 || anim.endFrame >= spriteSheet.totalFrames) {
        errors.push({
          code: 'INVALID_END_FRAME',
          level: 'error',
          field: `animations.${state}.endFrame`,
          message: `结束帧无效: ${anim.endFrame}，应该在 0-${spriteSheet.totalFrames - 1} 之间`,
          suggestion: '检查动画的结束帧配置',
        });
      }

      if (anim.startFrame > anim.endFrame) {
        errors.push({
          code: 'FRAME_RANGE_INVERTED',
          level: 'error',
          field: `animations.${state}`,
          message: `起始帧 (${anim.startFrame}) 大于结束帧 (${anim.endFrame})`,
          suggestion: '交换起始帧和结束帧的值',
        });
      }

      if (anim.fps <= 0 || anim.fps > 120) {
        errors.push({
          code: 'INVALID_FPS',
          level: 'error',
          field: `animations.${state}.fps`,
          message: `无效的 FPS: ${anim.fps}，应该介于 1-120 之间`,
          suggestion: '推荐使用与 meta.framerate 相同的值',
        });
      }
    }
  }

  /**
   * 验证处理配置
   */
  private validateProcessingConfig(
    processing: SpriteProcessingConfig,
    errors: ValidationError[],
    enabledFeatures: string[]
  ): void {
    // 验证色键配置
    if (processing.chromaKey) {
      enabledFeatures.push('chroma-key');
      this.validateChromaKey(processing.chromaKey, errors);
    }

    // 验证网格移除配置
    if (processing.gridRemoval) {
      enabledFeatures.push('grid-removal');
      this.validateGridRemoval(processing.gridRemoval, errors);
    }

    // 验证分辨率配置
    if (processing.resolution) {
      enabledFeatures.push('resolution-scaling');
      this.validateResolution(processing.resolution, errors);
    }

    // 验证优化配置
    if (processing.optimization) {
      enabledFeatures.push('optimization');
      this.validateOptimization(processing.optimization, errors);
    }
  }

  /**
   * 验证色键配置
   */
  private validateChromaKey(
    chromaKey: NonNullable<SpriteProcessingConfig['chromaKey']>,
    errors: ValidationError[]
  ): void {
    const validAlgorithms = ['yuv', 'hsl', 'classic', 'aggressive'];
    if (!validAlgorithms.includes(chromaKey.algorithm)) {
      errors.push({
        code: 'INVALID_CHROMA_KEY_ALGORITHM',
        level: 'error',
        field: 'processing.chromaKey.algorithm',
        message: `无效的色键算法: ${chromaKey.algorithm}`,
        suggestion: `使用以下之一: ${validAlgorithms.join(', ')}`,
      });
    }

    if (chromaKey.tolerance < 0 || chromaKey.tolerance > 255) {
      errors.push({
        code: 'INVALID_TOLERANCE',
        level: 'error',
        field: 'processing.chromaKey.tolerance',
        message: `容差值无效: ${chromaKey.tolerance}，应该介于 0-255 之间`,
        suggestion: '推荐值: 30-50',
      });
    }

    if (chromaKey.targetColor) {
      const { r, g, b } = chromaKey.targetColor;
      if (
        r < 0 ||
        r > 255 ||
        g < 0 ||
        g > 255 ||
        b < 0 ||
        b > 255
      ) {
        errors.push({
          code: 'INVALID_TARGET_COLOR',
          level: 'error',
          field: 'processing.chromaKey.targetColor',
          message: '目标颜色值无效，每个通道应该介于 0-255 之间',
          suggestion: '检查 RGB 值',
        });
      }
    }

    if (chromaKey.feathering !== undefined) {
      if (chromaKey.feathering < 0 || chromaKey.feathering > 1) {
        errors.push({
          code: 'INVALID_FEATHERING',
          level: 'error',
          field: 'processing.chromaKey.feathering',
          message: `边缘柔化值无效: ${chromaKey.feathering}，应该介于 0-1 之间`,
          suggestion: '推荐值: 0.2',
        });
      }
    }
  }

  /**
   * 验证网格移除配置
   */
  private validateGridRemoval(
    gridRemoval: NonNullable<SpriteProcessingConfig['gridRemoval']>,
    errors: ValidationError[]
  ): void {
    if (typeof gridRemoval.enabled !== 'boolean') {
      errors.push({
        code: 'INVALID_GRID_REMOVAL_ENABLED',
        level: 'error',
        field: 'processing.gridRemoval.enabled',
        message: 'enabled 字段必须是布尔值',
        suggestion: '设置为 true 或 false',
      });
    }

    if (gridRemoval.threshold !== undefined) {
      if (gridRemoval.threshold < 0 || gridRemoval.threshold > 255) {
        errors.push({
          code: 'INVALID_GRID_THRESHOLD',
          level: 'error',
          field: 'processing.gridRemoval.threshold',
          message: `阈值无效: ${gridRemoval.threshold}，应该介于 0-255 之间`,
          suggestion: '推荐值: 30',
        });
      }
    }

    if (gridRemoval.maxLineWidth !== undefined) {
      if (gridRemoval.maxLineWidth < 1 || gridRemoval.maxLineWidth > 100) {
        errors.push({
          code: 'INVALID_MAX_LINE_WIDTH',
          level: 'error',
          field: 'processing.gridRemoval.maxLineWidth',
          message: `最大线宽无效: ${gridRemoval.maxLineWidth}，应该介于 1-100 之间`,
          suggestion: '推荐值: 10',
        });
      }
    }
  }

  /**
   * 验证分辨率配置
   */
  private validateResolution(
    resolution: NonNullable<SpriteProcessingConfig['resolution']>,
    errors: ValidationError[]
  ): void {
    if (resolution.targetWidth < 0) {
      errors.push({
        code: 'INVALID_TARGET_WIDTH',
        level: 'error',
        field: 'processing.resolution.targetWidth',
        message: `目标宽度无效: ${resolution.targetWidth}，不能为负数`,
        suggestion: '使用 0 保持原始宽度，或设置为正数',
      });
    }

    if (resolution.targetHeight < 0) {
      errors.push({
        code: 'INVALID_TARGET_HEIGHT',
        level: 'error',
        field: 'processing.resolution.targetHeight',
        message: `目标高度无效: ${resolution.targetHeight}，不能为负数`,
        suggestion: '使用 0 保持宽高比，或设置为正数',
      });
    }

    const validQualities = ['low', 'medium', 'high'];
    if (!validQualities.includes(resolution.quality)) {
      errors.push({
        code: 'INVALID_QUALITY',
        level: 'error',
        field: 'processing.resolution.quality',
        message: `无效的质量设置: ${resolution.quality}`,
        suggestion: `使用以下之一: ${validQualities.join(', ')}`,
      });
    }
  }

  /**
   * 验证优化配置
   */
  private validateOptimization(
    optimization: NonNullable<SpriteProcessingConfig['optimization']>,
    errors: ValidationError[]
  ): void {
    if (typeof optimization.useImageBitmap !== 'boolean') {
      errors.push({
        code: 'INVALID_USE_IMAGE_BITMAP',
        level: 'error',
        field: 'processing.optimization.useImageBitmap',
        message: 'useImageBitmap 必须是布尔值',
        suggestion: '设置为 true 启用 ImageBitmap 预渲染',
      });
    }

    const validModes = ['all', 'currentAnimation', 'none'];
    if (!validModes.includes(optimization.bitmapMode)) {
      errors.push({
        code: 'INVALID_BITMAP_MODE',
        level: 'error',
        field: 'processing.optimization.bitmapMode',
        message: `无效的缓存模式: ${optimization.bitmapMode}`,
        suggestion: `使用以下之一: ${validModes.join(', ')}`,
      });
    }

    if (optimization.cacheSizeLimit !== undefined) {
      if (optimization.cacheSizeLimit < 0) {
        errors.push({
          code: 'INVALID_CACHE_SIZE_LIMIT',
          level: 'error',
          field: 'processing.optimization.cacheSizeLimit',
          message: `缓存大小限制无效: ${optimization.cacheSizeLimit}，不能为负数`,
          suggestion: '使用 0 表示不限制，或设置为正数（MB）',
        });
      }
    }
  }

  /**
   * 验证图片尺寸
   */
  private validateImageDimensions(
    image: HTMLImageElement,
    spriteSheetConfig: CharacterConfig['spriteSheet'],
    processing: SpriteProcessingConfig,
    errors: ValidationError[]
  ): void {
    if (image.width !== spriteSheetConfig.width) {
      errors.push({
        code: 'IMAGE_WIDTH_MISMATCH',
        level: 'warning',
        field: 'spriteSheet.width',
        message: `图片实际宽度 (${image.width}px) 与配置值 (${spriteSheetConfig.width}px) 不匹配`,
        suggestion: '更新配置中的 width 值，或使用 resolution.targetWidth 自动缩放',
      });
    }

    if (image.height !== spriteSheetConfig.height) {
      errors.push({
        code: 'IMAGE_HEIGHT_MISMATCH',
        level: 'warning',
        field: 'spriteSheet.height',
        message: `图片实际高度 (${image.height}px) 与配置值 (${spriteSheetConfig.height}px) 不匹配`,
        suggestion: '更新配置中的 height 值，或使用 resolution.targetHeight 自动缩放',
      });
    }
  }
}

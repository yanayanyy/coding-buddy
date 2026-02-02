/**
 * 精灵图处理相关类型定义
 *
 * 用于定义角色包中的精灵图处理配置，包括色键处理、网格移除、
 * 分辨率适配等增强功能。
 */

/**
 * 精灵图处理配置
 * 可选配置，不提供则使用默认的品红色背景处理
 */
export interface SpriteProcessingConfig {
  /** 色键处理配置 */
  chromaKey?: ChromaKeyConfig;

  /** 网格线移除配置 */
  gridRemoval?: GridRemovalConfig;

  /** 分辨率适配配置 */
  resolution?: ResolutionConfig;

  /** 性能优化配置 */
  optimization?: OptimizationConfig;
}

/**
 * 色键处理算法类型
 */
export type ChromaKeyAlgorithm = 'yuv' | 'hsl' | 'classic' | 'aggressive';

/**
 * 色键处理配置
 */
export interface ChromaKeyConfig {
  /** 使用的算法类型 */
  algorithm: ChromaKeyAlgorithm;

  /** 目标颜色（要移除的背景色） */
  targetColor: RGBColor;

  /** 容差值（0-255），越大越容易匹配 */
  tolerance: number;

  /** 边缘柔化程度（0-1），0为不柔化，1为最大柔化 */
  feathering?: number;

  /** 是否使用自适应容差（根据亮度调整容差） */
  adaptiveTolerance?: boolean;
}

/**
 * RGB 颜色
 */
export interface RGBColor {
  r: number; // 红色分量 (0-255)
  g: number; // 绿色分量 (0-255)
  b: number; // 蓝色分量 (0-255)
}

/**
 * 网格线移除配置
 */
export interface GridRemovalConfig {
  /** 是否启用网格移除 */
  enabled: boolean;

  /** 网格线检测阈值（0-255），越小越敏感 */
  threshold?: number;

  /** 网格线最大宽度（像素） */
  maxLineWidth?: number;

  /** 网格线类型（自动检测或手动指定） */
  gridType?: 'auto' | 'horizontal' | 'vertical' | 'both';
}

/**
 * 分辨率适配配置
 */
export interface ResolutionConfig {
  /** 目标宽度（0 表示保持原始宽度） */
  targetWidth: number;

  /** 目标高度（0 表示根据宽高比自动计算） */
  targetHeight: number;

  /** 缩放质量 */
  quality: ScaleQuality;

  /** 是否保持宽高比 */
  maintainAspectRatio?: boolean;
}

/**
 * 缩放质量类型
 */
export type ScaleQuality = 'low' | 'medium' | 'high';

/**
 * 性能优化配置
 */
export interface OptimizationConfig {
  /** 是否使用 ImageBitmap 预渲染 */
  useImageBitmap: boolean;

  /** ImageBitmap 缓存模式 */
  bitmapMode: BitmapCacheMode;

  /** 缓存大小限制（MB，0 表示不限制） */
  cacheSizeLimit?: number;
}

/**
 * ImageBitmap 缓存模式
 */
export type BitmapCacheMode = 'all' | 'currentAnimation' | 'none';

/**
 * 像素处理结果
 * 用于色键算法返回处理后的像素信息
 */
export interface PixelProcessingResult {
  /** 是否应该移除该像素（设为透明） */
  shouldRemove: boolean;

  /** 调整后的 alpha 值（0-255） */
  alpha: number;
}

/**
 * 色键算法接口
 * 所有色键算法必须实现此接口
 */
export interface IChromaKeyAlgorithm {
  /**
   * 处理单个像素
   * @param r 红色分量 (0-255)
   * @param g 绿色分量 (0-255)
   * @param b 蓝色分量 (0-255)
   * @param a 当前 alpha 值 (0-255)
   * @param targetColor 目标颜色
   * @param tolerance 容差值
   * @returns 处理结果
   */
  processPixel(
    r: number,
    g: number,
    b: number,
    a: number,
    targetColor: RGBColor,
    tolerance: number
  ): PixelProcessingResult;

  /**
   * 获取算法名称
   */
  getName(): string;
}

/**
 * 验证错误类型
 */
export interface ValidationError {
  /** 错误代码 */
  code: string;

  /** 错误级别 */
  level: 'error' | 'warning' | 'info';

  /** 错误信息 */
  message: string;

  /** 相关的字段路径 */
  field?: string;

  /** 建议 */
  suggestion?: string;
}

/**
 * 验证报告
 */
export interface ValidationReport {
  /** 是否验证通过 */
  valid: boolean;

  /** 错误列表 */
  errors: ValidationError[];

  /** 配置摘要 */
  summary: {
    /** 配置版本 */
    schemaVersion?: string;

    /** 是否启用高级功能 */
    hasAdvancedFeatures: boolean;

    /** 使用的功能列表 */
    enabledFeatures: string[];
  };
}

/**
 * 网格检测结果
 */
export interface GridDetectionResult {
  /** 是否检测到网格 */
  hasGrid: boolean;

  /** 水平网格线位置 */
  horizontalLines: number[];

  /** 垂直网格线位置 */
  verticalLines: number[];

  /** 网格线平均宽度 */
  averageLineWidth: number;
}

/**
 * 缩放结果
 */
export interface ScalingResult {
  /** 缩放后的 canvas */
  canvas: HTMLCanvasElement;

  /** 实际缩放比例 */
  scaleRatio: number;

  /** 是否进行了缩放 */
  wasScaled: boolean;
}

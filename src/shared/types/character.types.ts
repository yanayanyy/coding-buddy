import { SpriteProcessingConfig } from './spriteProcess.types';

export interface CharacterConfig {
  meta: CharacterMeta;
  spriteSheet: SpriteSheetConfig;
  animations: AnimationMap;
  /** 精灵图处理配置（可选） */
  processing?: SpriteProcessingConfig;
}

export interface CharacterMeta {
  name: string;
  author: string;
  version: string;
  description?: string;
  renderType: '2d' | '2.5d';
  framerate: number;
  /** 配置 schema 版本（用于向后兼容） */
  schemaVersion?: '1.0' | '2.0';
}

export interface SpriteSheetConfig {
  file: string;
  width: number;
  height: number;
  rows: number;
  cols: number;
  totalFrames: number;
}

export interface AnimationMap {
  [state: string]: AnimationConfig;
}

export interface AnimationConfig {
  startFrame: number;
  endFrame: number;
  fps: number;
  loop: boolean;
  priority?: number;
}

export interface LoadedCharacter {
  config: CharacterConfig;
  spriteSheet: HTMLImageElement;
}

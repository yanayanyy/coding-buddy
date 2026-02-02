import { useMemo, useEffect, useState } from 'react';
import { Texture } from 'pixi.js';
import { CharacterConfig } from '../../shared/types/character.types';
import { PetState } from '../../shared/types/state.types';
import { TextureManager } from '../core/TextureManager';

interface UsePixiSpriteRendererOptions {
  character: CharacterConfig;
  state: PetState;
  autoPlay?: boolean;
}

interface UsePixiSpriteRendererResult {
  textures: Texture[];
  animationSpeed: number;
  initialFrame: number;
  loop: boolean;
  isPlaying: boolean;
  loading: boolean;
  error: Error | null;
}

/**
 * PixiJS 精灵渲染 Hook
 *
 * 职责：
 * - 封装纹理加载逻辑
 * - 管理动画状态
 * - 计算动画速度（FPS → PixiJS 相对速度）
 * - 提供加载和错误状态
 */
export function usePixiSpriteRenderer({
  character,
  state,
  autoPlay = true
}: UsePixiSpriteRendererOptions): UsePixiSpriteRendererResult {
  const [textures, setTextures] = useState<Texture[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // 获取当前状态的动画配置
  const animation = useMemo(() => {
    const stateValue = String(state);
    const anim = character.animations[stateValue] || character.animations['0'];
    console.log('[usePixiSpriteRenderer] 获取动画配置:', {
      state: PetState[state],
      stateValue,
      animation: anim
    });
    return anim;
  }, [character, state]);

  // 加载纹理
  useEffect(() => {
    let cancelled = false;

    const loadTextures = async () => {
      console.log('[usePixiSpriteRenderer] 开始加载纹理...');
      setLoading(true);
      setError(null);

      try {
        const manager = TextureManager.getInstance();
        console.log('[usePixiSpriteRenderer] TextureManager 实例获取成功');

        const frames = await manager.loadSpriteSheet(
          character.spriteSheet.file,
          {
            width: character.spriteSheet.width,
            height: character.spriteSheet.height,
            rows: character.spriteSheet.rows,
            cols: character.spriteSheet.cols,
          }
        );

        if (cancelled) {
          console.log('[usePixiSpriteRenderer] 加载被取消');
          return;
        }

        // 提取当前动画的帧范围
        const animationFrames = frames.slice(
          animation.startFrame,
          animation.endFrame + 1
        );

        console.log('[usePixiSpriteRenderer] 加载成功:', {
          state: PetState[state],
          totalFrames: frames.length,
          animationFrames: animationFrames.length,
          startFrame: animation.startFrame,
          endFrame: animation.endFrame
        });

        setTextures(animationFrames);
        setLoading(false);
      } catch (err) {
        if (cancelled) {
          console.log('[usePixiSpriteRenderer] 加载被取消（错误后）');
          return;
        }

        const error = err instanceof Error ? err : new Error(String(err));
        console.error('[usePixiSpriteRenderer] 加载失败:', error);
        setError(error);
        setLoading(false);
      }
    };

    console.log('[usePixiSpriteRenderer] effect 触发', { state, character });
    loadTextures();

    return () => {
      console.log('[usePixiSpriteRenderer] effect 清理');
      cancelled = true;
    };
  }, [character, animation, state]);

  // 计算动画速度（PixiJS 使用相对速度）
  const animationSpeed = useMemo(() => {
    const fps = animation.fps || 8;
    const speed = fps / 60;
    console.log('[usePixiSpriteRenderer] 动画速度:', { fps, speed });
    return speed;
  }, [animation.fps]);

  return {
    textures,
    animationSpeed,
    initialFrame: 0,
    loop: animation.loop ?? true,
    isPlaying: autoPlay && !loading,
    loading,
    error,
  };
}

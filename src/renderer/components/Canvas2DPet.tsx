import React, { useRef, useEffect, useState } from 'react';
import { CharacterConfig } from '../../shared/types/character.types';
import { PetState } from '../../shared/types/state.types';
import { SpriteManager } from '../core/SpriteManager';

interface Canvas2DPetProps {
  state: PetState;
  character: CharacterConfig;
  className?: string;
  width?: number;
  height?: number;
}

/**
 * 使用 Canvas 2D API 渲染的宠物组件
 * 高质量渲染，使用 SpriteManager 管理精灵图
 */
export function Canvas2DPet({
  state,
  character,
  className,
  width = 250,
  height = 250
}: Canvas2DPetProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const framesRef = useRef<HTMLCanvasElement[]>([]);
  const spriteManager = SpriteManager.getInstance();

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    console.log('[Canvas2DPet] Canvas 已初始化');

    // 启用最高质量渲染
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const dpr = window.devicePixelRatio || 1;
    // 使用更高的分辨率以获得更好的画质
    const renderScale = 2; // 额外的放大因子
    canvas.width = width * dpr * renderScale;
    canvas.height = height * dpr * renderScale;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';

    console.log('[Canvas2DPet] Canvas 设置完成:', {
      dpr,
      renderScale,
      width: canvas.width,
      height: canvas.height
    });

    // 缩放上下文以匹配额外的分辨率
    ctx.scale(dpr * renderScale, dpr * renderScale);

    const loadSprites = async () => {
      try {
        console.log('[Canvas2DPet] 开始加载精灵图...');
        setLoading(true);
        setError(null);

        const frames = await spriteManager.loadSpriteSheet(
          character.spriteSheet.file,
          character.spriteSheet,
          character.processing
        );

        console.log('[Canvas2DPet] 精灵图加载成功，帧数:', frames.length);
        framesRef.current = frames;
        setLoading(false);

        // 开始动画循环
        startAnimation(ctx, frames, width, height);
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : String(err);
        console.error('[Canvas2DPet] 加载失败:', err);
        setError(errorMsg);
        setLoading(false);
      }
    };

    loadSprites();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [character, width, height, state]);

  const startAnimation = (
    ctx: CanvasRenderingContext2D,
    frames: HTMLCanvasElement[],
    canvasWidth: number,
    canvasHeight: number
  ) => {
    const animation = character.animations[String(state)] || character.animations['0'];
    const frameWidth = character.spriteSheet.width / character.spriteSheet.cols;
    const frameHeight = character.spriteSheet.height / character.spriteSheet.rows;

    let currentFrame = animation.startFrame;
    let lastTime = performance.now();
    const frameInterval = 1000 / animation.fps;

    const render = () => {
      if (frames.length === 0) return;

      const now = performance.now();
      const delta = now - lastTime;

      if (delta >= frameInterval) {
        lastTime = now - (delta % frameInterval);

        // 清除画布
        ctx.clearRect(0, 0, canvasWidth, canvasHeight);

        // 计算当前帧
        const frameIndex = currentFrame - animation.startFrame;
        const frameCanvas = frames[frameIndex];

        if (frameCanvas) {
          // 计算目标尺寸（保持宽高比）
          const padding = 0.85;
          const scaleX = (canvasWidth * padding) / frameWidth;
          const scaleY = (canvasHeight * padding) / frameHeight;
          const scale = Math.min(scaleX, scaleY);

          const destWidth = frameWidth * scale;
          const destHeight = frameHeight * scale;
          const destX = (canvasWidth - destWidth) / 2;
          const destY = (canvasHeight - destHeight) / 2;

          // 绘制帧
          ctx.drawImage(frameCanvas, destX, destY, destWidth, destHeight);
        }

        // 更新帧
        currentFrame++;
        if (currentFrame > animation.endFrame) {
          if (animation.loop) {
            currentFrame = animation.startFrame;
          } else {
            currentFrame = animation.endFrame;
          }
        }
      }

      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();
  };

  if (loading) {
    return (
      <div
        className={className}
        style={{
          width: width + 'px',
          height: height + 'px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '12px',
          color: '#666',
          backgroundColor: 'rgba(0, 0, 0, 0.05)',
          borderRadius: '8px',
        }}
      >
        加载中...
      </div>
    );
  }

  if (error) {
    return (
      <div
        className={className}
        style={{
          width: width + 'px',
          height: height + 'px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '12px',
          color: '#f56565',
          backgroundColor: 'rgba(245, 101, 101, 0.1)',
          borderRadius: '8px',
          padding: '8px',
          textAlign: 'center',
        }}
      >
        加载失败: {error}
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{
        width: width + 'px',
        height: height + 'px',
        display: 'block',
        imageRendering: 'auto'
      }}
    />
  );
}

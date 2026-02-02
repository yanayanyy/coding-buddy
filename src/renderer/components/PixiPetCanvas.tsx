import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Application, AnimatedSprite } from 'pixi.js';
import { usePixiSpriteRenderer } from '../hooks/usePixiSpriteRenderer';
import { PetState } from '../../shared/types/state.types';
import { CharacterConfig } from '../../shared/types/character.types';

interface PixiPetCanvasProps {
  state: PetState;
  character: CharacterConfig;
  className?: string;
  width?: number;
  height?: number;
}

/**
 * PixiPetCanvas - PixiJS 画布组件
 *
 * 使用 PixiJS v8 原生 API + React hooks
 * 实现高性能的雪碧图动画播放
 */
export function PixiPetCanvas({
  state,
  character,
  className,
  width = 128,
  height = 128
}: PixiPetCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const appRef = useRef<Application | null>(null);
  const spriteRef = useRef<AnimatedSprite | null>(null);
  const [appReady, setAppReady] = useState(false);
  const [canvasMounted, setCanvasMounted] = useState(false);

  const {
    textures,
    animationSpeed,
    loop,
    isPlaying,
    loading,
    error,
  } = usePixiSpriteRenderer({
    character,
    state,
    autoPlay: true,
  });

  // 使用callback ref确保canvas已经挂载
  const setCanvasRef = useCallback((node: HTMLCanvasElement | null) => {
    if (node) {
      console.log('[PixiPetCanvas] Canvas ref 已设置');
      canvasRef.current = node;
      setCanvasMounted(true);
    }
  }, []);

  // 初始化 PixiJS 应用
  useEffect(() => {
    if (!canvasMounted || !canvasRef.current) {
      console.log('[PixiPetCanvas] 等待canvas挂载...');
      return;
    }

    const canvas = canvasRef.current;
    let mounted = true;

    // 计算 devicePixelRatio 以支持高 DPI 屏幕
    const dpr = window.devicePixelRatio || 1;
    // 使用额外的缩放因子提升画质
    const renderScale = 2; // 渲染倍数
    const canvasWidth = width * dpr * renderScale;
    const canvasHeight = height * dpr * renderScale;

    console.log('[PixiPetCanvas] 开始初始化 PixiJS 应用...', {
      dpr,
      renderScale,
      canvasWidth,
      canvasHeight
    });

    // PixiJS v8 使用新的初始化方式
    const app = new Application();

    // 使用更高的分辨率提升画质
    app.init({
      canvas,
      width: canvasWidth,
      height: canvasHeight,
      backgroundAlpha: 0,
      antialias: true,  // 启用抗锯齿
      resolution: 1, // 我们手动处理缩放
      autoDensity: false,
      // 添加高画质设置
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
      hello: true,
      backgroundColor: 0x000000,
    }).then(() => {
      if (!mounted) {
        console.log('[PixiPetCanvas] 组件已卸载,跳过初始化');
        return;
      }

      console.log('[PixiPetCanvas] PixiJS 应用初始化成功');
      appRef.current = app;
      setAppReady(true);

      // 设置画布的 CSS 尺寸
      if (canvas) {
        canvas.style.width = width + 'px';
        canvas.style.height = height + 'px';
      }
    }).catch((err) => {
      console.error('[PixiPetCanvas] PixiJS 应用初始化失败:', err);
    });

    return () => {
      mounted = false;
      console.log('[PixiPetCanvas] 清理 PixiJS 应用');
      if (appRef.current) {
        appRef.current.destroy(true, { children: true, texture: true });
        appRef.current = null;
      }
      setAppReady(false);
    };
  }, [canvasMounted, width, height]);

  // 更新动画精灵
  useEffect(() => {
    if (!appRef.current || !appReady || textures.length === 0) {
      console.log('[PixiPetCanvas] 跳过精灵创建:', {
        hasApp: !!appRef.current,
        appReady,
        texturesCount: textures.length
      });
      return;
    }

    const app = appRef.current;

    // 移除旧的精灵
    if (spriteRef.current) {
      app.stage.removeChild(spriteRef.current);
      spriteRef.current.destroy();
      spriteRef.current = null;
    }

    // 创建新的动画精灵
    const animatedSprite = new AnimatedSprite(textures);
    animatedSprite.animationSpeed = animationSpeed;
    animatedSprite.loop = loop;

    // 获取纹理的原始尺寸
    const textureWidth = textures[0]?.width || 128;
    const textureHeight = textures[0]?.height || 128;

    // 获取实际的 canvas 尺寸（考虑 renderScale）
    const dpr = window.devicePixelRatio || 1;
    const renderScale = 2;
    const canvasWidth = width * dpr * renderScale;
    const canvasHeight = height * dpr * renderScale;

    console.log('[PixiPetCanvas] 纹理尺寸:', {
      textureWidth,
      textureHeight,
      canvasWidth,
      canvasHeight,
      frameCount: textures.length,
      dpr,
      renderScale
    });

    // 计算缩放比例，使精灵完整显示在画布中
    // 留出 15% 的边距，确保不会裁剪
    const padding = 0.85;
    const scaleX = (canvasWidth * padding) / textureWidth;
    const scaleY = (canvasHeight * padding) / textureHeight;
    const scale = Math.min(scaleX, scaleY); // 保持宽高比

    console.log('[PixiPetCanvas] 缩放计算:', {
      scaleX,
      scaleY,
      scale,
      padding,
      scaledWidth: textureWidth * scale,
      scaledHeight: textureHeight * scale
    });

    // 应用缩放
    animatedSprite.scale.set(scale);

    // 优化画质设置
    animatedSprite.roundPixels = false; // 不进行像素取整，保持亚像素精度
    animatedSprite.anchor.set(0.5);
    animatedSprite.x = canvasWidth / 2;
    animatedSprite.y = canvasHeight / 2;

    // 启用纹理平滑
    animatedSprite.texture.scaleMode = 'linear'; // 使用线性插值

    if (isPlaying) {
      animatedSprite.play();
    }

    app.stage.addChild(animatedSprite);
    spriteRef.current = animatedSprite;

    console.log('[PixiPetCanvas] 动画精灵创建成功:', {
      frameCount: textures.length,
      animationSpeed,
      loop,
      isPlaying
    });

    return () => {
      if (spriteRef.current && app.stage) {
        app.stage.removeChild(spriteRef.current);
        spriteRef.current.destroy();
        spriteRef.current = null;
      }
    };
  }, [textures, animationSpeed, loop, isPlaying, width, height, appReady]);

  // 加载中状态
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

  // 错误状态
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
        加载失败: {error.message}
      </div>
    );
  }

  // 正常渲染
  return (
    <canvas
      ref={setCanvasRef}
      className={className}
      style={{
        width: width + 'px',
        height: height + 'px',
        display: 'block',
        imageRendering: 'auto' // 使用高质量图像渲染
      }}
    />
  );
}

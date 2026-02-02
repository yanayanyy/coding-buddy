import { useEffect, useRef, useState } from 'react';
import { ParticleSystem } from '../core/ParticleSystem';

export interface AnimationState {
  name: string;
  startFrame: number;
  endFrame: number;
  loop: boolean;
  fps?: number;
}

export interface SpriteAnimatorConfig {
  spriteSheet: string;
  frameWidth: number;
  frameHeight: number;
  columns: number;
  rows: number;
  totalFrames: number;
  states: Record<string, AnimationState>;
  defaultState: string;
}

interface SpriteAnimatorProps {
  config: SpriteAnimatorConfig;
  state: string;
  onStateComplete?: (state: string) => void;
  enableParticles?: boolean;
  className?: string;
}

export function EnhancedSpriteAnimator({
  config,
  state,
  onStateComplete,
  enableParticles = true,
  className = ''
}: SpriteAnimatorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particleCanvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const particleSystemRef = useRef<ParticleSystem | null>(null);
  const currentStateRef = useRef<string>(state);
  const currentFrameRef = useRef<number>(0);
  const lastFrameTimeRef = useRef<number>(0);

  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 加载雪碧图
    const img = new Image();
    img.src = config.spriteSheet;

    img.onload = () => {
      imageRef.current = img;

      // 设置主canvas尺寸
      canvas.width = config.frameWidth;
      canvas.height = config.frameHeight;

      // 初始化粒子系统
      if (enableParticles && particleCanvasRef.current) {
        const pCanvas = particleCanvasRef.current;
        pCanvas.width = config.frameWidth * 2;
        pCanvas.height = config.frameHeight * 2;

        particleSystemRef.current = new ParticleSystem(pCanvas);
        particleSystemRef.current.start();
      }

      setIsReady(true);
      startAnimation(ctx, img);
    };

    return () => {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (particleSystemRef.current) {
        particleSystemRef.current.stop();
      }
    };
  }, [config.spriteSheet]);

  // 状态切换时重置帧
  useEffect(() => {
    if (currentStateRef.current !== state) {
      currentStateRef.current = state;
      currentFrameRef.current = 0;
    }
  }, [state]);

  const startAnimation = (ctx: CanvasRenderingContext2D, img: HTMLImageElement) => {
    const animate = (currentTime: number) => {
      const currentState = config.states[currentStateRef.current];
      if (!currentState) return;

      const fps = currentState.fps || 60;
      const frameInterval = 1000 / fps;

      if (currentTime - lastFrameTimeRef.current >= frameInterval) {
        // 清除画布
        ctx.clearRect(0, 0, config.frameWidth, config.frameHeight);

        // 计算当前帧
        const frameIndex = currentState.startFrame + currentFrameRef.current;
        const col = frameIndex % config.columns;
        const row = Math.floor(frameIndex / config.columns);

        // 绘制当前帧
        ctx.drawImage(
          img,
          col * config.frameWidth,
          row * config.frameHeight,
          config.frameWidth,
          config.frameHeight,
          0,
          0,
          config.frameWidth,
          config.frameHeight
        );

        // 更新帧索引
        const totalFrames = currentState.endFrame - currentState.startFrame + 1;
        currentFrameRef.current++;

        // 检查动画是否完成
        if (currentFrameRef.current >= totalFrames) {
          if (currentState.loop) {
            currentFrameRef.current = 0;
          } else {
            currentFrameRef.current = totalFrames - 1;
            onStateComplete?.(currentStateRef.current);
          }
        }

        // 发射粒子（在特定状态下）
        if (enableParticles && particleSystemRef.current) {
          emitParticlesForState(currentStateRef.current);
        }

        lastFrameTimeRef.current = currentTime;
      }

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);
  };

  const emitParticlesForState = (state: string) => {
    const ps = particleSystemRef.current;
    if (!ps) return;

    // 根据状态发射不同的粒子
    switch (state) {
      case 'SLEEP':
        // 每30帧发射一个Z
        if (currentFrameRef.current % 30 === 0) {
          ps.emit({
            x: config.frameWidth * 0.8,
            y: config.frameHeight * 0.2,
            vx: (Math.random() - 0.5) * 0.5,
            vy: -Math.random() * 1 - 0.5,
            maxLife: 60,
            size: 12 + Math.random() * 8,
            text: 'Z'
          });
        }
        break;

      case 'THINKING':
        // 每20帧发射一个...
        if (currentFrameRef.current % 20 === 0) {
          ps.emit({
            x: config.frameWidth * 0.9,
            y: config.frameHeight * 0.1,
            vx: (Math.random() - 0.5) * 0.3,
            vy: -Math.random() * 0.5,
            maxLife: 40,
            size: 10,
            text: '.'
          });
        }
        break;
    }
  };

  if (!isReady) return null;

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <canvas
        ref={canvasRef}
        className={className}
        style={{
          width: config.frameWidth,
          height: config.frameHeight,
          display: 'block',
          position: 'relative',
          zIndex: 1
        }}
      />
      {enableParticles && (
        <canvas
          ref={particleCanvasRef}
          style={{
            position: 'absolute',
            top: -config.frameHeight * 0.5,
            left: -config.frameWidth * 0.5,
            width: config.frameWidth * 2,
            height: config.frameHeight * 2,
            pointerEvents: 'none',
            zIndex: 0
          }}
        />
      )}
    </div>
  );
}

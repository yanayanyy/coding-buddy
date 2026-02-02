import { useRef, useEffect } from 'react';
import { CharacterConfig, AnimationConfig } from '../../shared/types/character.types';

interface SpriteRendererOptions {
  config: CharacterConfig;
  spriteSheet: HTMLImageElement;
  animation: AnimationConfig;
  fps: number;
  canvas: HTMLCanvasElement;
}

export function useSpriteRenderer({
  config,
  spriteSheet,
  animation,
  fps,
  canvas
}: SpriteRendererOptions) {
  const animationRef = useRef<number | null>(null);
  const frameIndexRef = useRef<number>(animation.startFrame);
  const lastFrameTimeRef = useRef<number>(performance.now());

  useEffect(() => {
    if (!canvas || !spriteSheet) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    const frameWidth = config.spriteSheet.width / config.spriteSheet.cols;
    const frameHeight = config.spriteSheet.height / config.spriteSheet.rows;
    const frameInterval = 1000 / fps;

    const render = (currentTime: number) => {
      const deltaTime = currentTime - lastFrameTimeRef.current;

      if (deltaTime >= frameInterval) {
        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Calculate frame position
        const frameIndex = frameIndexRef.current;
        const row = Math.floor(frameIndex / config.spriteSheet.cols);
        const col = frameIndex % config.spriteSheet.cols;

        const sx = col * frameWidth;
        const sy = row * frameHeight;

        // Draw sprite frame
        ctx.drawImage(
          spriteSheet,
          sx, sy, frameWidth, frameHeight,
          0, 0, canvas.width, canvas.height
        );

        // Update frame index
        if (frameIndexRef.current < animation.endFrame) {
          frameIndexRef.current++;
        } else if (animation.loop) {
          frameIndexRef.current = animation.startFrame;
        }

        lastFrameTimeRef.current = currentTime;
      }

      animationRef.current = requestAnimationFrame(render);
    };

    animationRef.current = requestAnimationFrame(render);

    return () => {
      if (animationRef.current !== null) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [config, spriteSheet, animation, fps, canvas]);

  const reset = () => {
    frameIndexRef.current = animation.startFrame;
    lastFrameTimeRef.current = performance.now();
  };

  return { reset };
}

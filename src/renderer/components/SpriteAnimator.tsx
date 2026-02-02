import { useEffect, useRef } from 'react';

interface SpriteAnimatorProps {
  spriteSheet: string;
  frameWidth: number;
  frameHeight: number;
  columns: number;
  rows: number;
  totalFrames: number;
  fps?: number;
  startFrame?: number;
  endFrame?: number;
}

export function SpriteAnimator({
  spriteSheet,
  frameWidth,
  frameHeight,
  columns,
  rows,
  totalFrames,
  fps = 8,
  startFrame = 0,
  endFrame = 7
}: SpriteAnimatorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const processedImageRef = useRef<HTMLImageElement | null>(null);
  const animationFrameIdRef = useRef<number | null>(null);
  const currentFrameRef = useRef<number>(startFrame);
  const lastFrameTimeRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.src = spriteSheet;

    img.onload = () => {
      console.log('Sprite loaded');

      canvas.width = frameWidth;
      canvas.height = frameHeight;

      // 计算源图片中每一帧的实际尺寸
      const sourceFrameWidth = img.width / columns;
      const sourceFrameHeight = img.height / rows;

      // 预处理整个雪碧图：去除品红背景
      const preparedImage = prepareTransparentImage(img);

      if (preparedImage) {
        processedImageRef.current = preparedImage;
        startAnimation(ctx, sourceFrameWidth, sourceFrameHeight);
      }
    };

    return () => {
      if (animationFrameIdRef.current !== null) {
        cancelAnimationFrame(animationFrameIdRef.current);
      }
    };
  }, []);

  const prepareTransparentImage = (img: HTMLImageElement): HTMLImageElement | null => {
    // 创建离屏canvas，大小为整个雪碧图尺寸
    const offscreenCanvas = document.createElement('canvas');
    offscreenCanvas.width = img.width;
    offscreenCanvas.height = img.height;
    const offscreenCtx = offscreenCanvas.getContext('2d');

    if (!offscreenCtx) return null;

    // 绘制完整雪碧图到离屏canvas
    offscreenCtx.drawImage(img, 0, 0);

    // 获取整个雪碧图的像素数据
    const imageData = offscreenCtx.getImageData(0, 0, img.width, img.height);
    const data = imageData.data;
    let removedCount = 0;

    // 遍历所有像素，精准匹配纯品红色并设为透明
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      // 精准匹配纯品红色 (255, 0, 255)
      if (r === 255 && g === 0 && b === 255) {
        data[i + 3] = 0;  // 设置为完全透明
        removedCount++;
      }
    }

    console.log(`Removed ${removedCount} magenta pixels from sprite sheet`);

    // 将处理后的像素数据放回离屏canvas
    offscreenCtx.putImageData(imageData, 0, 0);

    // 创建新的图片对象存储处理后的结果
    const processedImg = new Image();
    processedImg.src = offscreenCanvas.toDataURL();

    return processedImg;
  };

  const startAnimation = (
    ctx: CanvasRenderingContext2D,
    sourceFrameWidth: number,
    sourceFrameHeight: number
  ) => {
    const animate = (currentTime: number) => {
      const frameInterval = 1000 / fps;
      const deltaTime = currentTime - lastFrameTimeRef.current;

      if (deltaTime >= frameInterval) {
        ctx.clearRect(0, 0, frameWidth, frameHeight);

        const processedImg = processedImageRef.current;
        if (processedImg) {
          // 计算当前帧在雪碧图中的位置
          const frameIndex = currentFrameRef.current;
          const col = frameIndex % columns;
          const row = Math.floor(frameIndex / columns);

          const sx = col * sourceFrameWidth;
          const sy = row * sourceFrameHeight;

          // 从预处理后的雪碧图中绘制当前帧
          ctx.drawImage(
            processedImg,
            sx, sy, sourceFrameWidth, sourceFrameHeight,
            0, 0, frameWidth, frameHeight
          );
        }

        currentFrameRef.current++;
        if (currentFrameRef.current > endFrame) {
          currentFrameRef.current = startFrame;
        }

        lastFrameTimeRef.current = currentTime;
      }

      animationFrameIdRef.current = requestAnimationFrame(animate);
    };

    animationFrameIdRef.current = requestAnimationFrame(animate);
  };

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: `${frameWidth}px`,
        height: `${frameHeight}px`,
        display: 'block'
      }}
    />
  );
}

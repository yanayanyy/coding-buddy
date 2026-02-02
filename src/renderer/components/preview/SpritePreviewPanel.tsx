/**
 * 精灵图预览面板
 *
 * 实时预览精灵图动画，支持逐帧播放和调试。
 */

import React, { useState, useEffect, useRef } from 'react';

interface SpritePreviewPanelProps {
  frames: HTMLCanvasElement[] | HTMLImageElement[];
  fps?: number;
  width?: number;
  height?: number;
  showFrameGrid?: boolean;
}

export const SpritePreviewPanel: React.FC<SpritePreviewPanelProps> = ({
  frames,
  fps = 10,
  width = 200,
  height = 200,
  showFrameGrid = false,
}) => {
  const [currentFrame, setCurrentFrame] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // 自动播放
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setCurrentFrame((prev) => (prev + 1) % frames.length);
    }, (1000 / fps) * playbackSpeed);

    return () => clearInterval(interval);
  }, [isPlaying, fps, playbackSpeed, frames.length]);

  // 渲染当前帧
  useEffect(() => {
    if (!canvasRef.current || frames.length === 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const frame = frames[currentFrame];
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(frame, 0, 0, canvas.width, canvas.height);
  }, [currentFrame, frames]);

  const handleNextFrame = () => {
    setCurrentFrame((prev) => (prev + 1) % frames.length);
  };

  const handlePrevFrame = () => {
    setCurrentFrame((prev) => (prev - 1 + frames.length) % frames.length);
  };

  const handleTogglePlay = () => {
    setIsPlaying((prev) => !prev);
  };

  const handleFrameSelect = (frameIndex: number) => {
    setCurrentFrame(frameIndex);
    setIsPlaying(false);
  };

  if (frames.length === 0) {
    return <div style={{ padding: '20px' }}>没有可用的帧</div>;
  }

  return (
    <div style={{ padding: '20px', border: '1px solid #ddd', borderRadius: '8px' }}>
      <h3>精灵图预览</h3>

      {/* 主预览区域 */}
      <div
        style={{
          position: 'relative',
          display: 'inline-block',
          border: '2px solid #333',
          backgroundColor: '#f0f0f0',
        }}
      >
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          style={{
            imageRendering: 'pixelated',
          }}
        />
      </div>

      {/* 控制按钮 */}
      <div style={{ marginTop: '15px', display: 'flex', gap: '10px', alignItems: 'center' }}>
        <button onClick={handleTogglePlay} style={{ padding: '8px 16px' }}>
          {isPlaying ? '⏸ 暂停' : '▶ 播放'}
        </button>
        <button onClick={handlePrevFrame} style={{ padding: '8px 16px' }}>
          ⏮ 上一帧
        </button>
        <button onClick={handleNextFrame} style={{ padding: '8px 16px' }}>
          下一帧 ⏭
        </button>

        <div style={{ marginLeft: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <label>播放速度:</label>
          <input
            type="range"
            min="0.1"
            max="2"
            step="0.1"
            value={playbackSpeed}
            onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
            style={{ width: '100px' }}
          />
          <span>{playbackSpeed.toFixed(1)}x</span>
        </div>
      </div>

      {/* 当前帧信息 */}
      <div style={{ marginTop: '10px', color: '#666' }}>
        帧: {currentFrame + 1} / {frames.length} ({fps} FPS)
      </div>

      {/* 帧网格 */}
      {showFrameGrid && (
        <FrameGrid
          frames={frames}
          currentFrame={currentFrame}
          onFrameSelect={handleFrameSelect}
          frameWidth={60}
          frameHeight={60}
        />
      )}
    </div>
  );
};

interface FrameGridProps {
  frames: HTMLCanvasElement[] | HTMLImageElement[];
  currentFrame: number;
  onFrameSelect: (frameIndex: number) => void;
  frameWidth: number;
  frameHeight: number;
}

const FrameGrid: React.FC<FrameGridProps> = ({
  frames,
  currentFrame,
  onFrameSelect,
  frameWidth,
  frameHeight,
}) => {
  return (
    <div style={{ marginTop: '20px' }}>
      <h4>所有帧</h4>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(60px, 1fr))',
          gap: '5px',
          maxHeight: '300px',
          overflowY: 'auto',
          border: '1px solid #ddd',
          padding: '10px',
        }}
      >
        {frames.map((frame, index) => (
          <div
            key={index}
            onClick={() => onFrameSelect(index)}
            style={{
              width: frameWidth,
              height: frameHeight,
              border: `2px solid ${index === currentFrame ? '#007bff' : '#ddd'}`,
              cursor: 'pointer',
              backgroundColor: '#f5f5f5',
              position: 'relative',
            }}
          >
            <canvas
              width={frameWidth}
              height={frameHeight}
              style={{ imageRendering: 'pixelated' }}
              ref={(canvas) => {
                if (canvas) {
                  const ctx = canvas.getContext('2d');
                  if (ctx) {
                    ctx.drawImage(frame, 0, 0, frameWidth, frameHeight);
                  }
                }
              }}
            />
            {index === currentFrame && (
              <div
                style={{
                  position: 'absolute',
                  top: '2px',
                  right: '2px',
                  backgroundColor: '#007bff',
                  color: 'white',
                  fontSize: '10px',
                  padding: '2px 4px',
                  borderRadius: '2px',
                }}
              >
                {index + 1}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

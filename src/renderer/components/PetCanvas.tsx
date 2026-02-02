import { useRef, useEffect, useState } from 'react';
import { PetState } from '../../shared/types/state.types';
import { CharacterConfig } from '../../shared/types/character.types';
import { useAnimation } from '../hooks/useAnimation';
import { useSpriteRenderer } from '../hooks/useSpriteRenderer';

interface PetCanvasProps {
  state: PetState;
  character: CharacterConfig;
  spriteSheet: HTMLImageElement;
}

export function PetCanvas({ state, character, spriteSheet }: PetCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 128, height: 128 });

  const animation = useAnimation(character, state);

  useEffect(() => {
    if (!canvasRef.current) {
      return;
    }

    // Set canvas size
    const frameWidth = character.spriteSheet.width / character.spriteSheet.cols;
    const frameHeight = character.spriteSheet.height / character.spriteSheet.rows;

    setCanvasSize({
      width: frameWidth,
      height: frameHeight
    });

    canvasRef.current.width = frameWidth;
    canvasRef.current.height = frameHeight;
  }, [character]);

  useSpriteRenderer({
    config: character,
    spriteSheet,
    animation: animation.current!,
    fps: animation.fps,
    canvas: canvasRef.current!
  });

  return (
    <canvas
      ref={canvasRef}
      width={canvasSize.width}
      height={canvasSize.height}
      style={{
        display: 'block',
        background: 'transparent'
      }}
    />
  );
}

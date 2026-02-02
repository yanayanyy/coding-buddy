import { useState, useEffect } from 'react';
import { PetState } from '../../shared/types/state.types';
import { CharacterConfig, AnimationConfig } from '../../shared/types/character.types';

interface AnimationState {
  current: AnimationConfig | null;
  fps: number;
  loop: boolean;
}

export function useAnimation(config: CharacterConfig, state: PetState) {
  const [animation, setAnimation] = useState<AnimationState>({
    current: null,
    fps: 60,
    loop: true
  });

  useEffect(() => {
    const stateName = Object.keys(PetState)[state];
    const animConfig = config.animations[stateName];

    if (animConfig) {
      setAnimation({
        current: animConfig,
        fps: animConfig.fps,
        loop: animConfig.loop
      });
    }
  }, [state, config]);

  return animation;
}

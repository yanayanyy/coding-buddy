import { PetState } from '../types/state.types';

export const STATE_PRIORITIES: Record<PetState, number> = {
  [PetState.IDLE]: 0,
  [PetState.CODING]: 10,
  [PetState.RUNNING]: 20,
  [PetState.THINKING]: 30,
  [PetState.ERROR]: 40,
  [PetState.DONE]: 50
};

export const STATE_NAMES: Record<PetState, string> = {
  [PetState.IDLE]: 'IDLE',
  [PetState.CODING]: 'CODING',
  [PetState.RUNNING]: 'RUNNING',
  [PetState.THINKING]: 'THINKING',
  [PetState.ERROR]: 'ERROR',
  [PetState.DONE]: 'DONE'
};

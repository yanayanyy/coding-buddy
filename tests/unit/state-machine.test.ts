import { describe, it, expect, beforeEach } from 'vitest';
import { StateMachine } from '../../src/main/core/state-machine';
import { PetState } from '../../src/shared/types/state.types';

describe('StateMachine', () => {
  let stateMachine: StateMachine;
  let stateChanges: PetState[];

  beforeEach(() => {
    stateMachine = new StateMachine();
    stateChanges = [];
    stateMachine.on('stateChange', (state) => {
      stateChanges.push(state);
    });
  });

  it('should start in IDLE state', () => {
    expect(stateMachine.getCurrentState()).toBe(PetState.IDLE);
  });

  it('should transition to THINKING state', () => {
    stateMachine.setState(PetState.THINKING);
    expect(stateMachine.getCurrentState()).toBe(PetState.THINKING);
    expect(stateChanges).toEqual([PetState.THINKING]);
  });

  it('should respect priority transitions', () => {
    stateMachine.setState(PetState.CODING);
    stateMachine.setState(PetState.THINKING); // Higher priority
    expect(stateMachine.getCurrentState()).toBe(PetState.THINKING);
  });

  it('should ignore lower priority transitions during debounce', () => {
    stateMachine.setState(PetState.THINKING);
    stateMachine.setState(PetState.IDLE); // Lower priority
    expect(stateMachine.getCurrentState()).toBe(PetState.THINKING);
  });

  it('should auto-transition from ERROR after timeout', async () => {
    stateMachine.setState(PetState.ERROR);
    expect(stateMachine.getCurrentState()).toBe(PetState.ERROR);

    // Wait for auto-transition (5 seconds)
    await new Promise(resolve => setTimeout(resolve, 5100));

    expect(stateMachine.getCurrentState()).toBe(PetState.IDLE);
  }, 10000);
});

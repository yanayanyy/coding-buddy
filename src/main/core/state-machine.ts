import { EventEmitter } from 'events';
import { PetState } from '../../shared/types/state.types';
import { STATE_PRIORITIES } from '../../shared/constants/states';

interface DebounceConfig {
  [key: number]: number;
}

const DEBOUNCE_CONFIG: DebounceConfig = {
  [PetState.THINKING]: 500,
  [PetState.CODING]: 300,
  [PetState.RUNNING]: 1000,
  [PetState.ERROR]: 5000,
  [PetState.DONE]: 3000
};

const TIMEOUT_CONFIG: DebounceConfig = {
  [PetState.THINKING]: 30000,
  [PetState.CODING]: 60000,
  [PetState.RUNNING]: 120000
};

export class StateMachine extends EventEmitter {
  private currentState: PetState = PetState.IDLE;
  private lastStateChange: number = Date.now();
  private debounceTimers: Map<PetState, NodeJS.Timeout> = new Map();
  private timeoutTimers: Map<PetState, NodeJS.Timeout> = new Map();

  constructor() {
    super();
  }

  getCurrentState(): PetState {
    return this.currentState;
  }

  setState(newState: PetState): void {
    const currentPriority = STATE_PRIORITIES[this.currentState];
    const newPriority = STATE_PRIORITIES[newState];

    // Check if transition should be allowed
    if (!this.shouldTransition(newState, newPriority)) {
      return;
    }

    // Clear existing timers
    this.clearTimers();

    // Update state
    const previousState = this.currentState;
    this.currentState = newState;
    this.lastStateChange = Date.now();

    this.emit('stateChange', newState, previousState);

    // Set up debounce timer
    this.setupDebounceTimer(newState);
    this.setupTimeoutTimer(newState);
  }

  private shouldTransition(newState: PetState, newPriority: number): boolean {
    const currentPriority = STATE_PRIORITIES[this.currentState];
    const timeSinceChange = Date.now() - this.lastStateChange;
    const minDuration = DEBOUNCE_CONFIG[this.currentState] || 0;

    // ERROR always interrupts
    if (newState === PetState.ERROR) {
      return true;
    }

    // Check debounce
    if (timeSinceChange < minDuration && newPriority <= currentPriority) {
      return false;
    }

    // Check priority
    return newPriority >= currentPriority;
  }

  private setupDebounceTimer(state: PetState): void {
    const duration = DEBOUNCE_CONFIG[state];
    if (!duration) return;

    const timer = setTimeout(() => {
      // Handle auto-transition for ERROR and DONE
      // Force the transition by clearing timers first and setting state directly
      if (state === PetState.ERROR || state === PetState.DONE) {
        this.clearTimers();
        this.currentState = PetState.IDLE;
        this.lastStateChange = Date.now();
        this.emit('stateChange', PetState.IDLE, state);
      }
    }, duration);

    this.debounceTimers.set(state, timer);
  }

  private setupTimeoutTimer(state: PetState): void {
    const timeout = TIMEOUT_CONFIG[state];
    if (!timeout) return;

    const timer = setTimeout(() => {
      this.setState(PetState.IDLE);
    }, timeout);

    this.timeoutTimers.set(state, timer);
  }

  private clearTimers(): void {
    this.debounceTimers.forEach(timer => clearTimeout(timer));
    this.timeoutTimers.forEach(timer => clearTimeout(timer));
    this.debounceTimers.clear();
    this.timeoutTimers.clear();
  }

  destroy(): void {
    this.clearTimers();
    this.removeAllListeners();
  }
}

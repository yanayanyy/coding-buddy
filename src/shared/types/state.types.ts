export enum PetState {
  IDLE = 0,
  CODING = 10,
  RUNNING = 20,
  THINKING = 30,
  ERROR = 40,
  DONE = 50
}

export interface StateChangeEvent {
  from: PetState;
  to: PetState;
  timestamp: number;
}

export interface StateTransition {
  from: PetState;
  to: PetState;
  priority: number;
}

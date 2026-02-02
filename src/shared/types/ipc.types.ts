import { PetState } from './state.types';

export interface IpcChannels {
  'state-change': PetState;
  'get-config': unknown;
  'set-config': unknown;
  'minimize': unknown;
  'restore': unknown;
}

export interface ElectronAPI {
  onStateChange: (callback: (state: PetState) => void) => void;
  minimize: () => void;
  restore: () => void;
}

import { contextBridge, ipcRenderer } from 'electron';
import { PetState } from '../shared/types/state.types';

const electronAPI = {
  onStateChange: (callback: (state: PetState) => void) => {
    ipcRenderer.on('state-change', (_event, state) => callback(state));
  },
  minimize: () => {
    ipcRenderer.send('minimize');
  },
  restore: () => {
    ipcRenderer.send('restore');
  },
  setWindowPosition: (x: number, y: number) => {
    ipcRenderer.send('set-window-position', { x, y });
  }
};

contextBridge.exposeInMainWorld('electronAPI', electronAPI);

export type ElectronAPI = typeof electronAPI;

import { ipcMain, BrowserWindow } from 'electron';
import { PetState } from '../../shared/types/state.types';

export function setupIPCHandlers(mainWindow: BrowserWindow) {
  // State change handler
  ipcMain.on('minimize', () => {
    mainWindow.minimize();
  });

  ipcMain.on('restore', () => {
    mainWindow.restore();
  });

  ipcMain.on('set-window-position', (_event, { x, y }) => {
    mainWindow.setPosition(x, y);
  });
}

export function sendStateToRenderer(mainWindow: BrowserWindow, state: PetState): void {
  mainWindow.webContents.send('state-change', state);
}

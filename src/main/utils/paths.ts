import { app } from 'electron';
import path from 'path';

export function getConfigPath(): string {
  return path.join(app.getPath('userData'), 'config.json');
}

export function getCharactersPath(): string {
  return path.join(app.getPath('userData'), 'characters');
}

export function getDefaultCharacterPath(): string {
  // In production, this will be in the app resources
  if (app.isPackaged) {
    return path.join(process.resourcesPath, 'characters', 'default-pet');
  }

  // In development, use the assets folder
  return path.join(__dirname, '../../assets/characters/default-pet');
}

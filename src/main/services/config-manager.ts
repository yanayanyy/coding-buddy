import fs from 'fs/promises';
import path from 'path';
import { AppConfig } from '../../shared/types/config.types';
import { getConfigPath, getCharactersPath } from '../utils/paths';

const DEFAULT_CONFIG: AppConfig = {
  window: {
    position: { x: 100, y: 100 },
    scale: 1.0,
    alwaysOnTop: true
  },
  character: {
    type: 'builtin',
    name: 'default-pet'
  }
};

export class ConfigManager {
  private configPath: string;
  private config: AppConfig;

  constructor() {
    this.configPath = getConfigPath();
    this.config = DEFAULT_CONFIG;
  }

  async load(): Promise<void> {
    try {
      const data = await fs.readFile(this.configPath, 'utf-8');
      this.config = { ...DEFAULT_CONFIG, ...JSON.parse(data) };
    } catch (error) {
      // Config doesn't exist, use default
      this.config = { ...DEFAULT_CONFIG };
      await this.save();
    }
  }

  async save(): Promise<void> {
    await fs.writeFile(
      this.configPath,
      JSON.stringify(this.config, null, 2),
      'utf-8'
    );
  }

  get(): AppConfig {
    return this.config;
  }

  async update(partial: Partial<AppConfig>): Promise<void> {
    this.config = { ...this.config, ...partial };
    await this.save();
  }

  getWindowConfig() {
    return this.config.window;
  }

  async updateWindowConfig(partial: Partial<AppConfig['window']>): Promise<void> {
    this.config.window = { ...this.config.window, ...partial };
    await this.save();
  }
}

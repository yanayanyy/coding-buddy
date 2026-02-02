export interface WindowConfig {
  position: {
    x: number;
    y: number;
  };
  scale: number;
  alwaysOnTop: boolean;
}

export interface AppConfig {
  window: WindowConfig;
  character: {
    type: 'builtin' | 'custom';
    name: string;
  };
}

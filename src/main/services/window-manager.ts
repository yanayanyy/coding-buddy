import { BrowserWindow, screen, Display, app } from 'electron';
import { WindowConfig } from '../../shared/types/config.types';

export class WindowManager {
  private window: BrowserWindow;
  private config: WindowConfig;

  constructor(window: BrowserWindow) {
    this.window = window;
    this.config = this.loadConfig();
    this.setupWindow();
    this.setupEventListeners();
  }

  private loadConfig(): WindowConfig {
    return {
      position: { x: 100, y: 100 },
      scale: 1.0,
      alwaysOnTop: true
    };
  }

  private setupWindow(): void {
    // Set platform-specific window level
    this.setWindowLevel();

    // Don't force initial position - use the position from window creation
    // Save current position as initial config
    const bounds = this.window.getBounds();
    this.config.position = { x: bounds.x, y: bounds.y };
  }

  private setWindowLevel(): void {
    const platform = process.platform;

    if (platform === 'darwin') {
      // macOS: Use screen-saver level (appears above fullscreen apps including Keynote)
      this.window.setAlwaysOnTop(true, 'screen-saver');

      // Additional: set window level again when focused to ensure it stays on top
      this.window.on('focus', () => {
        this.window.setAlwaysOnTop(true, 'screen-saver');
      });
    } else if (platform === 'win32') {
      // Windows: Use screen-saver level (Top-most)
      this.window.setAlwaysOnTop(true, 'screen-saver');
    } else {
      // Linux: Use dock type
      this.window.setAlwaysOnTop(true);
    }
  }

  private setupEventListeners(): void {
    // Save position when window is moved (dragged)
    this.window.on('move', () => {
      this.savePosition();
    });
  }

  private ensureOnScreen(): void {
    const bounds = this.window.getBounds();
    const displays = screen.getAllDisplays();

    // Find the display containing the window
    const currentDisplay = displays.find(display =>
      bounds.x >= display.bounds.x &&
      bounds.y >= display.bounds.y &&
      bounds.x < display.bounds.x + display.bounds.width &&
      bounds.y < display.bounds.y + display.bounds.height
    );

    if (!currentDisplay) {
      // Window is off-screen, move to primary display
      const primaryDisplay = screen.getPrimaryDisplay();
      const x = primaryDisplay.bounds.x + 100;
      const y = primaryDisplay.bounds.y + 100;
      this.window.setPosition(x, y);
    } else {
      // Clamp position within display bounds
      const x = Math.max(
        currentDisplay.bounds.x,
        Math.min(
          bounds.x,
          currentDisplay.bounds.x + currentDisplay.bounds.width - 100
        )
      );
      const y = Math.max(
        currentDisplay.bounds.y,
        Math.min(
          bounds.y,
          currentDisplay.bounds.y + currentDisplay.bounds.height - 100
        )
      );

      if (x !== bounds.x || y !== bounds.y) {
        this.window.setPosition(x, y);
      }
    }
  }

  private savePosition(): void {
    const bounds = this.window.getBounds();
    this.config.position = { x: bounds.x, y: bounds.y };
    // TODO: Persist to config file
  }

  enableDrag(): void {
    // Drag is handled by renderer process
    // This method is a placeholder for any main-process setup
  }

  minimize(): void {
    this.window.minimize();
  }

  restore(): void {
    this.window.restore();
    this.window.focus();
  }

  getConfig(): WindowConfig {
    return this.config;
  }

  updateConfig(config: Partial<WindowConfig>): void {
    this.config = { ...this.config, ...config };

    if (config.alwaysOnTop !== undefined) {
      this.window.setAlwaysOnTop(config.alwaysOnTop);
    }
  }

  forceToFront(): void {
    // Force window to front using screen-saver level for macOS fullscreen support
    this.window.setAlwaysOnTop(true, 'screen-saver');
    this.window.focus();

    // On macOS, also try to bring app to front
    if (process.platform === 'darwin') {
      app.focus();
    }
  }
}

# CodingBuddy 实施计划

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 构建一个跨平台桌面编程伴侣应用，通过桌面宠物展示 Claude Code 的任务执行状态

**Architecture:** 采用三层架构（Data/Application/Presentation），使用 Electron + TypeScript，通过状态机和单向数据流驱动 3D 预渲染雪碧图动画

**Tech Stack:** Electron, React 18, TypeScript, Zustand, Canvas API, Vite, XState, WebSocket

---

## Task 1: 项目初始化与基础配置

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `electron.vite.config.ts`
- Create: `.eslintrc.js`
- Create: `.prettierrc`
- Create: `src/main/index.ts`
- Create: `src/renderer/main.tsx`
- Create: `src/renderer/index.html`
- Create: `src/shared/types/state.types.ts`
- Create: `src/shared/constants/states.ts`

**Step 1: 初始化 package.json**

```bash
npm init -y
```

运行以创建基础 `package.json`，然后修改为：

```json
{
  "name": "coding-buddy",
  "version": "0.1.0",
  "description": "Desktop companion for Claude Code",
  "main": "dist/main/index.js",
  "scripts": {
    "dev": "electron-vite dev",
    "build": "electron-vite build",
    "preview": "electron-vite preview",
    "lint": "eslint src --ext .ts,.tsx",
    "test": "vitest"
  },
  "keywords": ["electron", "desktop", "pet", "animation"],
  "author": "CodingBuddy Team",
  "license": "MIT"
}
```

**Step 2: 安装核心依赖**

```bash
npm install electron electron-vite vite react react-dom
npm install -D typescript @types/react @types/react-dom @types/node
npm install -D eslint prettier
npm install zustand xstate
npm install -D vitest @vitest/ui
```

**Step 3: 创建 TypeScript 配置**

创建 `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "module": "ESNext",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

**Step 4: 创建 Vite 配置**

创建 `vite.config.ts`:

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import electron from 'vite-plugin-electron';

export default defineConfig({
  plugins: [
    react(),
    electron([
      {
        entry: 'src/main/index.ts',
        vite: {
          build: {
            outDir: 'dist/main',
            rollupOptions: {
              external: ['electron']
            }
          }
        }
      }
    ])
  ],
  root: 'src/renderer',
  build: {
    outDir: '../../dist/renderer'
  }
});
```

**Step 5: 创建共享类型定义**

创建 `src/shared/types/state.types.ts`:

```typescript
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
```

创建 `src/shared/constants/states.ts`:

```typescript
import { PetState } from '../types/state.types';

export const STATE_PRIORITIES: Record<PetState, number> = {
  [PetState.IDLE]: 0,
  [PetState.CODING]: 10,
  [PetState.RUNNING]: 20,
  [PetState.THINKING]: 30,
  [PetState.ERROR]: 40,
  [PetState.DONE]: 50
};

export const STATE_NAMES: Record<PetState, string> = {
  [PetState.IDLE]: 'IDLE',
  [PetState.CODING]: 'CODING',
  [PetState.RUNNING]: 'RUNNING',
  [PetState.THINKING]: 'THINKING',
  [PetState.ERROR]: 'ERROR',
  [PetState.DONE]: 'DONE'
};
```

**Step 6: 创建基础主进程入口**

创建 `src/main/index.ts`:

```typescript
import { app, BrowserWindow } from 'electron';

let mainWindow: BrowserWindow | null = null;

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 200,
    height: 200,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    focusable: false,
    resizable: false,
    skipTaskbar: false,
    webPreferences: {
      preload: `${__dirname}/preload.js`,
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(`${__dirname}/../renderer/index.html`);
  }
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
```

**Step 7: 创建基础渲染进程入口**

创建 `src/renderer/main.tsx`:

```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/global.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

创建 `src/renderer/App.tsx`:

```typescript
export default function App() {
  return (
    <div className="app">
      <h1>CodingBuddy</h1>
    </div>
  );
}
```

创建 `src/renderer/index.html`:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>CodingBuddy</title>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/main.tsx"></script>
</body>
</html>
```

创建 `src/renderer/styles/global.css`:

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  overflow: hidden;
}

.app {
  width: 100vw;
  height: 100vh;
  background: transparent;
}
```

**Step 8: 运行并验证**

```bash
npm run dev
```

预期: Electron 窗口启动，显示 "CodingBuddy" 标题，窗口透明且始终在顶部

**Step 9: 提交**

```bash
git add .
git commit -m "feat: initialize project with Electron + React + TypeScript"
```

---

## Task 2: 状态机引擎实现

**Files:**
- Create: `src/main/core/state-machine.ts`
- Create: `tests/unit/state-machine.test.ts`

**Step 1: 编写状态机测试**

创建 `tests/unit/state-machine.test.ts`:

```typescript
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
  });
});
```

**Step 2: 运行测试验证失败**

```bash
npm test -- state-machine.test.ts
```

预期: FAIL with "Cannot find module '../../src/main/core/state-machine'"

**Step 3: 实现状态机**

创建 `src/main/core/state-machine.ts`:

```typescript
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
      if (state === PetState.ERROR || state === PetState.DONE) {
        this.setState(PetState.IDLE);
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
```

**Step 4: 运行测试验证通过**

```bash
npm test -- state-machine.test.ts
```

预期: PASS (所有测试通过)

**Step 5: 提交**

```bash
git add .
git commit -m "feat: implement state machine with priority and debounce"
```

---

## Task 3: 窗口管理器实现

**Files:**
- Create: `src/main/services/window-manager.ts`
- Create: `src/shared/types/config.types.ts`
- Modify: `src/main/index.ts`

**Step 1: 创建配置类型**

创建 `src/shared/types/config.types.ts`:

```typescript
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
```

**Step 2: 实现窗口管理器**

创建 `src/main/services/window-manager.ts`:

```typescript
import { BrowserWindow, screen, Display } from 'electron';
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

    // Set initial position
    this.window.setPosition(this.config.position.x, this.config.position.y);

    // Ensure window is on screen
    this.ensureOnScreen();
  }

  private setWindowLevel(): void {
    const platform = process.platform;

    if (platform === 'darwin') {
      // macOS: Use screen-scraper level (highest)
      this.window.setAlwaysOnTop(true, 'screen-scraper');
    } else if (platform === 'win32') {
      // Windows: Use screen-saver level
      this.window.setAlwaysOnTop(true, 'screen-saver');
    } else {
      // Linux: Use dock type
      this.window.setAlwaysOnTop(true);
    }
  }

  private setupEventListeners(): void {
    this.window.on('move', () => {
      this.savePosition();
    });

    this.window.on('moved', () => {
      this.ensureOnScreen();
    });

    // Handle screen changes
    screen.on('display-metrics-changed', () => {
      this.ensureOnScreen();
    });

    screen.on('display-added', () => {
      this.ensureOnScreen();
    });

    screen.on('display-removed', () => {
      this.ensureOnScreen();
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
}
```

**Step 3: 集成到主进程**

修改 `src/main/index.ts`:

```typescript
import { app, BrowserWindow } from 'electron';
import { WindowManager } from './services/window-manager';

let mainWindow: BrowserWindow | null = null;
let windowManager: WindowManager | null = null;

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 200,
    height: 200,
    frame: false,
    transparent: true,
    focusable: false,
    resizable: false,
    skipTaskbar: false,
    webPreferences: {
      preload: `${__dirname}/preload.js`,
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  // Initialize window manager
  windowManager = new WindowManager(mainWindow);

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(`${__dirname}/../renderer/index.html`);
  }
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
```

**Step 4: 测试窗口功能**

```bash
npm run dev
```

验证:
- 窗口出现在屏幕左上角
- 窗口始终在最上层
- 窗口背景透明
- 尝试移动窗口到屏幕边缘，不会超出边界

**Step 5: 提交**

```bash
git add .
git commit -m "feat: implement window manager with multi-monitor support"
```

---

## Task 4: WebSocket 服务器实现

**Files:**
- Create: `src/main/server/websocket-server.ts`
- Create: `src/shared/types/hook.types.ts`
- Modify: `src/main/index.ts`

**Step 1: 定义 Hook 事件类型**

创建 `src/shared/types/hook.types.ts`:

```typescript
export interface HookEvent {
  type: string;
  payload: any;
  timestamp: number;
}

export interface ToolUseStartPayload {
  tool: string;
}

export interface ToolUseEndPayload {
  tool: string;
  status: 'success' | 'error';
}
```

**Step 2: 实现 WebSocket 服务器**

创建 `src/main/server/websocket-server.ts`:

```typescript
import WebSocket from 'ws';
import { EventEmitter } from 'events';
import { HookEvent } from '../../shared/types/hook.types';

export class WebSocketServer extends EventEmitter {
  private wss: WebSocket.Server;
  private port: number;
  private clients: Set<WebSocket> = new Set();

  constructor(port: number = 3737) {
    super();
    this.port = port;
    this.wss = new WebSocket.Server({ port });

    this.wss.on('connection', (ws: WebSocket) => {
      this.handleConnection(ws);
    });

    console.log(`WebSocket server listening on port ${this.port}`);
  }

  private handleConnection(ws: WebSocket): void {
    console.log('Hook client connected');
    this.clients.add(ws);

    ws.on('message', (data: Buffer) => {
      this.handleMessage(data);
    });

    ws.on('close', () => {
      console.log('Hook client disconnected');
      this.clients.delete(ws);
    });

    ws.on('error', (error: Error) => {
      console.error('WebSocket error:', error);
      this.clients.delete(ws);
    });
  }

  private handleMessage(data: Buffer): void {
    try {
      const event: HookEvent = JSON.parse(data.toString());
      console.log('Received hook event:', event.type);
      this.emit('hook-event', event);
    } catch (error) {
      console.error('Failed to parse hook event:', error);
    }
  }

  broadcast(event: HookEvent): void {
    const message = JSON.stringify(event);
    this.clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  }

  close(): void {
    this.clients.forEach(client => client.close());
    this.wss.close();
  }
}
```

**Step 3: 安装 WebSocket 依赖**

```bash
npm install ws @types/ws
```

**Step 4: 集成到主进程**

修改 `src/main/index.ts`:

```typescript
import { app, BrowserWindow } from 'electron';
import { WindowManager } from './services/window-manager';
import { WebSocketServer } from './server/websocket-server';

let mainWindow: BrowserWindow | null = null;
let windowManager: WindowManager | null = null;
let wsServer: WebSocketServer | null = null;

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 200,
    height: 200,
    frame: false,
    transparent: true,
    focusable: false,
    resizable: false,
    skipTaskbar: false,
    webPreferences: {
      preload: `${__dirname}/preload.js`,
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  windowManager = new WindowManager(mainWindow);

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(`${__dirname}/../renderer/index.html`);
  }
}

app.whenReady().then(() => {
  createWindow();

  // Start WebSocket server
  wsServer = new WebSocketServer(3737);
  wsServer.on('hook-event', (event) => {
    console.log('Hook event received:', event);
    // TODO: Forward to state machine
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
```

**Step 5: 测试 WebSocket 服务器**

```bash
npm run dev
```

在另一个终端测试:

```bash
curl -X POST http://localhost:3737 -H "Content-Type: application/json" -d '{"type":"test","payload":{},"timestamp":123456789}'
```

或使用 websocat:

```bash
echo '{"type":"test","payload":{},"timestamp":123456789}' | websocat ws://localhost:3737
```

预期: 在 Electron DevTools 控制台看到 "Hook event received" 日志

**Step 6: 提交**

```bash
git add .
git commit -m "feat: implement WebSocket server for Claude Code hooks"
```

---

## Task 5: Hook 事件到状态映射

**Files:**
- Create: `src/main/collectors/hook-collector.ts`
- Create: `src/shared/constants/hook-mappings.ts`
- Modify: `src/main/index.ts`

**Step 1: 定义 Hook 映射常量**

创建 `src/shared/constants/hook-mappings.ts`:

```typescript
import { PetState } from '../types/state.types';

export const HOOK_EVENT_MAPPING: Record<string, PetState | Record<string, PetState>> = {
  'PromptSend': PetState.THINKING,
  'ToolUseStart': {
    'Bash': PetState.RUNNING,
    'Read': PetState.CODING,
    'Write': PetState.CODING,
    'Edit': PetState.CODING,
    'default': PetState.RUNNING
  },
  'TaskComplete': PetState.DONE
};

export const TOOL_STATUS_MAPPING: Record<string, PetState> = {
  'success': PetState.DONE,
  'error': PetState.ERROR
};

export function mapHookEventToState(eventType: string, payload?: any): PetState | null {
  const mapping = HOOK_EVENT_MAPPING[eventType];

  if (!mapping) {
    return null;
  }

  if (typeof mapping === 'number') {
    return mapping;
  }

  // Handle tool-specific mappings
  if (payload && payload.tool) {
    return mapping[payload.tool] || mapping['default'] || PetState.RUNNING;
  }

  // Handle status mappings
  if (payload && payload.status) {
    return TOOL_STATUS_MAPPING[payload.status] || null;
  }

  return null;
}
```

**Step 2: 实现 Hook 收集器**

创建 `src/main/collectors/hook-collector.ts`:

```typescript
import { EventEmitter } from 'events';
import { WebSocketServer } from '../server/websocket-server';
import { HookEvent } from '../../shared/types/hook-event.types';
import { PetState } from '../../shared/types/state.types';
import { mapHookEventToState } from '../../shared/constants/hook-mappings';

export class HookCollector extends EventEmitter {
  private wsServer: WebSocketServer;
  private enabled: boolean = true;

  constructor(wsServer: WebSocketServer) {
    super();
    this.wsServer = wsServer;
    this.setupEventListeners();
  }

  private setupEventListeners(): void {
    this.wsServer.on('hook-event', (event: HookEvent) => {
      if (!this.enabled) {
        return;
      }

      this.handleHookEvent(event);
    });
  }

  private handleHookEvent(event: HookEvent): void {
    const state = mapHookEventToState(event.type, event.payload);

    if (state !== null) {
      console.log(`Hook event ${event.type} -> state ${state}`);
      this.emit('state-detected', state);
    }
  }

  enable(): void {
    this.enabled = true;
  }

  disable(): void {
    this.enabled = false;
  }

  isEnabled(): boolean {
    return this.enabled;
  }
}
```

**Step 3: 集成到主进程**

修改 `src/main/index.ts`:

```typescript
import { app, BrowserWindow } from 'electron';
import { WindowManager } from './services/window-manager';
import { WebSocketServer } from './server/websocket-server';
import { HookCollector } from './collectors/hook-collector';
import { StateMachine } from './core/state-machine';

let mainWindow: BrowserWindow | null = null;
let windowManager: WindowManager | null = null;
let wsServer: WebSocketServer | null = null;
let hookCollector: HookCollector | null = null;
let stateMachine: StateMachine | null = null;

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 200,
    height: 200,
    frame: false,
    transparent: true,
    focusable: false,
    resizable: false,
    skipTaskbar: false,
    webPreferences: {
      preload: `${__dirname}/preload.js`,
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  windowManager = new WindowManager(mainWindow);

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(`${__dirname}/../renderer/index.html`);
  }
}

app.whenReady().then(() => {
  createWindow();

  // Initialize state machine
  stateMachine = new StateMachine();
  stateMachine.on('stateChange', (state) => {
    console.log('State changed to:', state);
    // TODO: Send to renderer via IPC
  });

  // Start WebSocket server
  wsServer = new WebSocketServer(3737);

  // Initialize hook collector
  hookCollector = new HookCollector(wsServer);
  hookCollector.on('state-detected', (state: PetState) => {
    stateMachine!.setState(state);
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
```

**Step 4: 测试状态映射**

```bash
npm run dev
```

测试命令:

```bash
# 测试思考状态
echo '{"type":"PromptSend","payload":{},"timestamp":123456789}' | websocat ws://localhost:3737

# 测试编码状态
echo '{"type":"ToolUseStart","payload":{"tool":"Write"},"timestamp":123456789}' | websocat ws://localhost:3737

# 测试运行状态
echo '{"type":"ToolUseStart","payload":{"tool":"Bash"},"timestamp":123456789}' | websocat ws://localhost:3737

# 测试完成状态
echo '{"type":"TaskComplete","payload":{},"timestamp":123456789}' | websocat ws://localhost:3737
```

预期: DevTools 控制台显示状态变化日志

**Step 5: 提交**

```bash
git add .
git commit -m "feat: implement hook collector with state mapping"
```

---

## Task 6: 动画资源类型定义

**Files:**
- Create: `src/shared/types/character.types.ts`
- Create: `src/shared/schemas/character.schema.json`

**Step 1: 定义角色配置类型**

创建 `src/shared/types/character.types.ts`:

```typescript
export interface CharacterConfig {
  meta: CharacterMeta;
  spriteSheet: SpriteSheetConfig;
  animations: AnimationMap;
}

export interface CharacterMeta {
  name: string;
  author: string;
  version: string;
  description?: string;
  renderType: '2d' | '2.5d';
  framerate: number;
}

export interface SpriteSheetConfig {
  file: string;
  width: number;
  height: number;
  rows: number;
  cols: number;
  totalFrames: number;
}

export interface AnimationMap {
  [state: string]: AnimationConfig;
}

export interface AnimationConfig {
  startFrame: number;
  endFrame: number;
  fps: number;
  loop: boolean;
  priority?: number;
}

export interface LoadedCharacter {
  config: CharacterConfig;
  spriteSheet: HTMLImageElement;
}
```

**Step 2: 创建 JSON Schema**

创建 `src/shared/schemas/character.schema.json`:

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": ["meta", "spriteSheet", "animations"],
  "properties": {
    "meta": {
      "type": "object",
      "required": ["name", "author", "version", "renderType", "framerate"],
      "properties": {
        "name": { "type": "string" },
        "author": { "type": "string" },
        "version": { "type": "string" },
        "description": { "type": "string" },
        "renderType": { "enum": ["2d", "2.5d"] },
        "framerate": { "type": "number", "minimum": 1 }
      }
    },
    "spriteSheet": {
      "type": "object",
      "required": ["file", "width", "height", "rows", "cols", "totalFrames"],
      "properties": {
        "file": { "type": "string" },
        "width": { "type": "number", "minimum": 1 },
        "height": { "type": "number", "minimum": 1 },
        "rows": { "type": "number", "minimum": 1 },
        "cols": { "type": "number", "minimum": 1 },
        "totalFrames": { "type": "number", "minimum": 1 }
      }
    },
    "animations": {
      "type": "object",
      "additionalProperties": {
        "type": "object",
        "required": ["startFrame", "endFrame", "fps", "loop"],
        "properties": {
          "startFrame": { "type": "number", "minimum": 0 },
          "endFrame": { "type": "number", "minimum": 0 },
          "fps": { "type": "number", "minimum": 1 },
          "loop": { "type": "boolean" },
          "priority": { "type": "number" }
        }
      }
    }
  }
}
```

**Step 3: 创建示例角色配置**

创建 `assets/characters/default-pet/config.json`:

```json
{
  "meta": {
    "name": "default-pet",
    "author": "CodingBuddy Team",
    "version": "1.0.0",
    "description": "Default 2.5D pre-rendered character",
    "renderType": "2.5d",
    "framerate": 60
  },
  "spriteSheet": {
    "file": "sprites.png",
    "width": 2048,
    "height": 2048,
    "rows": 8,
    "cols": 8,
    "totalFrames": 64
  },
  "animations": {
    "IDLE": {
      "startFrame": 0,
      "endFrame": 7,
      "fps": 8,
      "loop": true
    },
    "THINKING": {
      "startFrame": 8,
      "endFrame": 15,
      "fps": 12,
      "loop": true
    },
    "CODING": {
      "startFrame": 16,
      "endFrame": 23,
      "fps": 12,
      "loop": true
    },
    "RUNNING": {
      "startFrame": 24,
      "endFrame": 31,
      "fps": 16,
      "loop": true
    },
    "ERROR": {
      "startFrame": 32,
      "endFrame": 39,
      "fps": 8,
      "loop": false
    },
    "DONE": {
      "startFrame": 40,
      "endFrame": 47,
      "fps": 12,
      "loop": false
    }
  }
}
```

**Step 4: 提交**

```bash
git add .
git commit -m "feat: define character configuration types and schema"
```

---

## Task 7: Canvas 动画渲染器

**Files:**
- Create: `src/renderer/hooks/useSpriteRenderer.ts`
- Create: `src/renderer/hooks/useAnimation.ts`
- Create: `src/renderer/components/PetCanvas.tsx`
- Modify: `src/renderer/App.tsx`

**Step 1: 实现 Sprite 渲染 Hook**

创建 `src/renderer/hooks/useSpriteRenderer.ts`:

```typescript
import { useRef, useEffect } from 'react';
import { CharacterConfig, AnimationConfig } from '../../shared/types/character.types';

interface SpriteRendererOptions {
  config: CharacterConfig;
  spriteSheet: HTMLImageElement;
  animation: AnimationConfig;
  fps: number;
  canvas: HTMLCanvasElement;
}

export function useSpriteRenderer({
  config,
  spriteSheet,
  animation,
  fps,
  canvas
}: SpriteRendererOptions) {
  const animationRef = useRef<number | null>(null);
  const frameIndexRef = useRef<number>(animation.startFrame);
  const lastFrameTimeRef = useRef<number>(performance.now());

  useEffect(() => {
    if (!canvas || !spriteSheet) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    const frameWidth = config.spriteSheet.width / config.spriteSheet.cols;
    const frameHeight = config.spriteSheet.height / config.spriteSheet.rows;
    const frameInterval = 1000 / fps;

    const render = (currentTime: number) => {
      const deltaTime = currentTime - lastFrameTimeRef.current;

      if (deltaTime >= frameInterval) {
        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Calculate frame position
        const frameIndex = frameIndexRef.current;
        const row = Math.floor(frameIndex / config.spriteSheet.cols);
        const col = frameIndex % config.spriteSheet.cols;

        const sx = col * frameWidth;
        const sy = row * frameHeight;

        // Draw sprite frame
        ctx.drawImage(
          spriteSheet,
          sx, sy, frameWidth, frameHeight,
          0, 0, canvas.width, canvas.height
        );

        // Update frame index
        if (frameIndexRef.current < animation.endFrame) {
          frameIndexRef.current++;
        } else if (animation.loop) {
          frameIndexRef.current = animation.startFrame;
        }

        lastFrameTimeRef.current = currentTime;
      }

      animationRef.current = requestAnimationFrame(render);
    };

    animationRef.current = requestAnimationFrame(render);

    return () => {
      if (animationRef.current !== null) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [config, spriteSheet, animation, fps, canvas]);

  const reset = () => {
    frameIndexRef.current = animation.startFrame;
    lastFrameTimeRef.current = performance.now();
  };

  return { reset };
}
```

**Step 2: 实现动画管理 Hook**

创建 `src/renderer/hooks/useAnimation.ts`:

```typescript
import { useState, useEffect } from 'react';
import { PetState } from '../../shared/types/state.types';
import { CharacterConfig, AnimationConfig } from '../../shared/types/character.types';

interface AnimationState {
  current: AnimationConfig | null;
  fps: number;
  loop: boolean;
}

export function useAnimation(config: CharacterConfig, state: PetState) {
  const [animation, setAnimation] = useState<AnimationState>({
    current: null,
    fps: 60,
    loop: true
  });

  useEffect(() => {
    const stateName = Object.keys(PetState)[state];
    const animConfig = config.animations[stateName];

    if (animConfig) {
      setAnimation({
        current: animConfig,
        fps: animConfig.fps,
        loop: animConfig.loop
      });
    }
  }, [state, config]);

  return animation;
}
```

**Step 3: 实现 PetCanvas 组件**

创建 `src/renderer/components/PetCanvas.tsx`:

```typescript
import { useRef, useEffect, useState } from 'react';
import { PetState } from '../../shared/types/state.types';
import { CharacterConfig } from '../../shared/types/character.types';
import { useAnimation } from '../hooks/useAnimation';
import { useSpriteRenderer } from '../hooks/useSpriteRenderer';

interface PetCanvasProps {
  state: PetState;
  character: CharacterConfig;
  spriteSheet: HTMLImageElement;
}

export function PetCanvas({ state, character, spriteSheet }: PetCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 128, height: 128 });

  const animation = useAnimation(character, state);

  useEffect(() => {
    if (!canvasRef.current) {
      return;
    }

    // Set canvas size
    const frameWidth = character.spriteSheet.width / character.spriteSheet.cols;
    const frameHeight = character.spriteSheet.height / character.spriteSheet.rows;

    setCanvasSize({
      width: frameWidth,
      height: frameHeight
    });

    canvasRef.current.width = frameWidth;
    canvasRef.current.height = frameHeight;
  }, [character]);

  useSpriteRenderer({
    config: character,
    spriteSheet,
    animation: animation.current!,
    fps: animation.fps,
    canvas: canvasRef.current!
  });

  return (
    <canvas
      ref={canvasRef}
      width={canvasSize.width}
      height={canvasSize.height}
      style={{
        display: 'block',
        background: 'transparent'
      }}
    />
  );
}
```

**Step 4: 更新 App 组件**

修改 `src/renderer/App.tsx`:

```typescript
import { useState, useEffect } from 'react';
import { PetCanvas } from './components/PetCanvas';
import { PetState } from '../shared/types/state.types';
import { CharacterConfig } from '../shared/types/character.types';

// TODO: Load from config
const mockConfig: CharacterConfig = {
  meta: {
    name: 'default-pet',
    author: 'CodingBuddy Team',
    version: '1.0.0',
    renderType: '2.5d',
    framerate: 60
  },
  spriteSheet: {
    file: 'sprites.png',
    width: 2048,
    height: 2048,
    rows: 8,
    cols: 8,
    totalFrames: 64
  },
  animations: {
    '0': { // IDLE
      startFrame: 0,
      endFrame: 7,
      fps: 8,
      loop: true
    },
    '30': { // THINKING
      startFrame: 8,
      endFrame: 15,
      fps: 12,
      loop: true
    },
    '10': { // CODING
      startFrame: 16,
      endFrame: 23,
      fps: 12,
      loop: true
    },
    '20': { // RUNNING
      startFrame: 24,
      endFrame: 31,
      fps: 16,
      loop: true
    },
    '40': { // ERROR
      startFrame: 32,
      endFrame: 39,
      fps: 8,
      loop: false
    },
    '50': { // DONE
      startFrame: 40,
      endFrame: 47,
      fps: 12,
      loop: false
    }
  }
};

export default function App() {
  const [state, setState] = useState<PetState>(PetState.IDLE);
  const [spriteSheet, setSpriteSheet] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    // Load sprite sheet
    const img = new Image();
    img.src = '/assets/sprites.png'; // TODO: Use actual path
    img.onload = () => {
      setSpriteSheet(img);
    };

    // Listen for state changes from main process
    window.electronAPI?.onStateChange((newState: PetState) => {
      setState(newState);
    });
  }, []);

  if (!spriteSheet) {
    return <div>Loading...</div>;
  }

  return (
    <div className="app">
      <PetCanvas
        state={state}
        character={mockConfig}
        spriteSheet={spriteSheet}
      />
    </div>
  );
}
```

**Step 5: 创建测试雪碧图**

创建一个简单的测试雪碧图 `assets/characters/default-pet/sprites.png`（占位符）

**Step 6: 提交**

```bash
git add .
git commit -m "feat: implement Canvas sprite renderer with animation"
```

---

## Task 8: IPC 通信实现

**Files:**
- Create: `src/main/ipc-handlers.ts`
- Create: `src/main/preload.ts`
- Create: `src/shared/types/ipc.types.ts`
- Modify: `src/main/index.ts`

**Step 1: 定义 IPC 类型**

创建 `src/shared/types/ipc.types.ts`:

```typescript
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
```

**Step 2: 实现预加载脚本**

创建 `src/main/preload.ts`:

```typescript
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
  }
};

contextBridge.exposeInMainWorld('electronAPI', electronAPI);

export type ElectronAPI = typeof electronAPI;
```

**Step 3: 实现 IPC 处理器**

创建 `src/main/ipc-handlers.ts`:

```typescript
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
}

export function sendStateToRenderer(mainWindow: BrowserWindow, state: PetState): void {
  mainWindow.webContents.send('state-change', state);
}
```

**Step 4: 集成到主进程**

修改 `src/main/index.ts`:

```typescript
import { app, BrowserWindow } from 'electron';
import { WindowManager } from './services/window-manager';
import { WebSocketServer } from './server/websocket-server';
import { HookCollector } from './collectors/hook-collector';
import { StateMachine } from './core/state-machine';
import { setupIPCHandlers, sendStateToRenderer } from './ipc-handlers';

let mainWindow: BrowserWindow | null = null;
let windowManager: WindowManager | null = null;
let wsServer: WebSocketServer | null = null;
let hookCollector: HookCollector | null = null;
let stateMachine: StateMachine | null = null;

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 200,
    height: 200,
    frame: false,
    transparent: true,
    focusable: false,
    resizable: false,
    skipTaskbar: false,
    webPreferences: {
      preload: `${__dirname}/preload.js`,
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  windowManager = new WindowManager(mainWindow);
  setupIPCHandlers(mainWindow);

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(`${__dirname}/../renderer/index.html`);
  }
}

app.whenReady().then(() => {
  createWindow();

  // Initialize state machine
  stateMachine = new StateMachine();
  stateMachine.on('stateChange', (state: PetState) => {
    console.log('State changed to:', state);
    if (mainWindow) {
      sendStateToRenderer(mainWindow, state);
    }
  });

  // Start WebSocket server
  wsServer = new WebSocketServer(3737);

  // Initialize hook collector
  hookCollector = new HookCollector(wsServer);
  hookCollector.on('state-detected', (state: PetState) => {
    stateMachine!.setState(state);
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
```

**Step 5: 更新 Vite 配置以包含预加载脚本**

修改 `vite.config.ts`:

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  root: 'src/renderer',
  build: {
    outDir: '../../dist/renderer'
  },
  // Preload script configuration
  preload: 'src/main/preload.ts',
  buildPreload: true
});
```

**Step 6: 测试 IPC 通信**

```bash
npm run dev
```

在渲染进程控制台测试:

```javascript
// 在 DevTools Console 中
window.electronAPI.minimize();
window.electronAPI.restore();
```

预期: 窗口最小化/恢复

**Step 7: 提交**

```bash
git add .
git commit -m "feat: implement IPC communication between main and renderer"
```

---

## Task 9: 可拖拽窗口实现

**Files:**
- Create: `src/renderer/components/DraggableWindow.tsx`
- Modify: `src/renderer/App.tsx`

**Step 1: 实现可拖拽窗口组件**

创建 `src/renderer/components/DraggableWindow.tsx`:

```typescript
import { useRef, useEffect, useState } from 'react';

interface DraggableWindowProps {
  children: React.ReactNode;
}

export function DraggableWindow({ children }: DraggableWindowProps) {
  const windowRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseDown = (e: MouseEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest('.no-drag')) {
        return;
      }

      setIsDragging(true);
      setDragOffset({
        x: e.clientX - position.x,
        y: e.clientY - position.y
      });
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) {
        return;
      }

      const newPosition = {
        x: e.clientX - dragOffset.x,
        y: e.clientY - dragOffset.y
      };

      setPosition(newPosition);

      // Update window position via IPC
      window.electronAPI?.setWindowPosition(newPosition.x, newPosition.y);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragOffset, position]);

  return (
    <div
      ref={windowRef}
      style={{
        position: 'absolute',
        left: `${position.x}px`,
        top: `${position.y}px`,
        cursor: isDragging ? 'grabbing' : 'grab',
        userSelect: 'none'
      }}
    >
      {children}
    </div>
  );
}
```

**Step 2: 更新 ElectronAPI 接口**

修改 `src/main/preload.ts`:

```typescript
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
```

**Step 3: 添加位置设置 IPC 处理器**

修改 `src/main/ipc-handlers.ts`:

```typescript
import { ipcMain, BrowserWindow } from 'electron';
import { PetState } from '../../shared/types/state.types';

export function setupIPCHandlers(mainWindow: BrowserWindow) {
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
```

**Step 4: 更新 App 组件使用 DraggableWindow**

修改 `src/renderer/App.tsx`:

```typescript
import { useState, useEffect } from 'react';
import { PetCanvas } from './components/PetCanvas';
import { DraggableWindow } from './components/DraggableWindow';
import { PetState } from '../shared/types/state.types';
import { CharacterConfig } from '../shared/types/character.types';

const mockConfig: CharacterConfig = {
  // ... (same as before)
};

export default function App() {
  const [state, setState] = useState<PetState>(PetState.IDLE);
  const [spriteSheet, setSpriteSheet] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = new Image();
    img.src = '/assets/sprites.png';
    img.onload = () => {
      setSpriteSheet(img);
    };

    window.electronAPI?.onStateChange((newState: PetState) => {
      setState(newState);
    });
  }, []);

  if (!spriteSheet) {
    return <div>Loading...</div>;
  }

  return (
    <DraggableWindow>
      <PetCanvas
        state={state}
        character={mockConfig}
        spriteSheet={spriteSheet}
      />
    </DraggableWindow>
  );
}
```

**Step 5: 测试拖拽功能**

```bash
npm run dev
```

验证:
- 点击并拖动窗口，窗口跟随鼠标移动
- 松开鼠标后窗口停止移动
- 光标在拖动时变为 grabbing

**Step 6: 提交**

```bash
git add .
git commit -m "feat: implement draggable window"
```

---

## Task 10: Claude Code Hooks 脚本模板

**Files:**
- Create: `templates/coding-buddy-hook.sh`
- Create: `scripts/setup-hooks.sh`

**Step 1: 创建 Hook 脚本模板**

创建 `templates/coding-buddy-hook.sh`:

```bash
#!/bin/bash

# CodingBuddy Hook for Claude Code
# This script sends state events to CodingBuddy's WebSocket server

# Configuration
CODING_BUDDY_PORT=${CODING_BUDDY_PORT:-3737}
CODING_BUDDY_HOST=${CODING_BUDDY_HOST:-127.0.0.1}

# Send event to CodingBuddy
send_event() {
  local event_type="$1"
  local payload="$2"

  curl -s \
    -X POST \
    -H "Content-Type: application/json" \
    -d "{\"type\":\"$event_type\",\"payload\":$payload,\"timestamp\":$(date +%s)000}" \
    http://$CODING_BUDDY_HOST:$CODING_BUDDY_PORT/event 2>/dev/null || true
}

# Handle different hook events
case "$CLAUDE_HOOK_EVENT" in
  PromptSend)
    send_event "PromptSend" "{}"
    ;;

  ToolUseStart)
    send_event "ToolUseStart" "{\"tool\":\"$CLAUDE_TOOL_NAME\"}"
    ;;

  ToolUseEnd)
    if [ "$CLAUDE_TOOL_STATUS" = "success" ]; then
      send_event "ToolUseEnd" "{\"tool\":\"$CLAUDE_TOOL_NAME\",\"status\":\"success\"}"
    else
      send_event "ToolUseEnd" "{\"tool\":\"$CLAUDE_TOOL_NAME\",\"status\":\"error\"}"
    fi
    ;;

  TaskComplete)
    send_event "TaskComplete" "{}"
    ;;

  TaskError)
    send_event "TaskError" "{}"
    ;;
esac

exit 0
```

**Step 2: 创建自动安装脚本**

创建 `scripts/setup-hooks.sh`:

```bash
#!/bin/bash

set -e

HOOKS_DIR="$HOME/.claude/hooks"
HOOK_FILE="$HOOKS_DIR/coding-buddy.sh"

echo "🔧 Installing CodingBuddy hooks for Claude Code..."

# Create hooks directory
mkdir -p "$HOOKS_DIR"

# Copy hook script
cp templates/coding-buddy-hook.sh "$HOOK_FILE"
chmod +x "$HOOK_FILE"

echo "✅ Hooks installed successfully!"
echo ""
echo "📝 Note: Make sure Claude Code is configured to run hooks:"
echo "   In ~/.claude/config.json:"
echo '   {'
echo '     "hooks": {'
echo '       "enabled": true,'
echo '       "script": "~/.claude/hooks/coding-buddy.sh"'
echo '     }'
echo '   }'
```

**Step 3: 使脚本可执行**

```bash
chmod +x templates/coding-buddy-hook.sh
chmod +x scripts/setup-hooks.sh
```

**Step 4: 测试 Hook 脚本**

```bash
# 手动测试 Hook 脚本
CLAUDE_HOOK_EVENT="PromptSend" ./templates/coding-buddy-hook.sh
```

**Step 5: 提交**

```bash
git add .
git commit -m "feat: add Claude Code hooks template and installer"
```

---

## Task 11: 配置管理器实现

**Files:**
- Create: `src/main/services/config-manager.ts`
- Create: `src/main/utils/paths.ts`
- Modify: `src/main/index.ts`

**Step 1: 实现路径工具**

创建 `src/main/utils/paths.ts`:

```typescript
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
```

**Step 2: 实现配置管理器**

创建 `src/main/services/config-manager.ts`:

```typescript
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

  update(partial: Partial<AppConfig>): void {
    this.config = { ...this.config, ...partial };
    this.save();
  }

  getWindowConfig() {
    return this.config.window;
  }

  updateWindowConfig(partial: Partial<AppConfig['window']>): void {
    this.config.window = { ...this.config.window, ...partial };
    this.save();
  }
}
```

**Step 3: 集成到主进程**

修改 `src/main/index.ts`:

```typescript
import { app, BrowserWindow } from 'electron';
import { WindowManager } from './services/window-manager';
import { ConfigManager } from './services/config-manager';
import { WebSocketServer } from './server/websocket-server';
import { HookCollector } from './collectors/hook-collector';
import { StateMachine } from './core/state-machine';
import { setupIPCHandlers, sendStateToRenderer } from './ipc-handlers';

let mainWindow: BrowserWindow | null = null;
let windowManager: WindowManager | null = null;
let configManager: ConfigManager | null = null;
let wsServer: WebSocketServer | null = null;
let hookCollector: HookCollector | null = null;
let stateMachine: StateMachine | null = null;

async function createWindow(): Promise<void> {
  mainWindow = new BrowserWindow({
    width: 200,
    height: 200,
    frame: false,
    transparent: true,
    focusable: false,
    resizable: false,
    skipTaskbar: false,
    webPreferences: {
      preload: `${__dirname}/preload.js`,
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  // Load config
  if (!configManager) {
    configManager = new ConfigManager();
    await configManager.load();
  }

  windowManager = new WindowManager(mainWindow);

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(`${__dirname}/../renderer/index.html`);
  }
}

app.whenReady().then(async () => {
  await createWindow();

  // Initialize state machine
  stateMachine = new StateMachine();
  stateMachine.on('stateChange', (state: PetState) => {
    console.log('State changed to:', state);
    if (mainWindow) {
      sendStateToRenderer(mainWindow, state);
    }
  });

  // Start WebSocket server
  wsServer = new WebSocketServer(3737);

  // Initialize hook collector
  hookCollector = new HookCollector(wsServer);
  hookCollector.on('state-detected', (state: PetState) => {
    stateMachine!.setState(state);
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
```

**Step 4: 测试配置管理**

```bash
npm run dev
```

验证配置文件是否创建在用户数据目录

**Step 5: 提交**

```bash
git add .
git commit -m "feat: implement config manager with persistence"
```

---

## Task 12: 应用打包配置

**Files:**
- Create: `electron-builder.json`
- Modify: `package.json`

**Step 1: 配置 electron-builder**

创建 `electron-builder.json`:

```json
{
  "appId": "com.codingbuddy.app",
  "productName": "CodingBuddy",
  "directories": {
    "output": "release"
  },
  "files": [
    "dist/**/*",
    "package.json"
  ],
  "mac": {
    "category": "public.app-category.developer-tools",
    "target": [
      {
        "target": "dmg",
        "arch": ["x64", "arm64"]
      }
    ],
    "icon": "assets/icons/icon.icns"
  },
  "win": {
    "target": [
      {
        "target": "nsis",
        "arch": ["x64"]
      }
    ],
    "icon": "assets/icons/icon.ico"
  },
  "linux": {
    "target": [
      {
        "target": "AppImage",
        "arch": ["x64"]
      },
      {
        "target": "deb",
        "arch": ["x64"]
      }
    ],
    "category": "Development",
    "icon": "assets/icons/icon.png"
  },
  "publish": {
    "provider": "github",
    "owner": "coding-buddy",
    "repo": "coding-buddy"
  }
}
```

**Step 2: 更新 package.json**

修改 `package.json`:

```json
{
  "name": "coding-buddy",
  "version": "0.1.0",
  "description": "Desktop companion for Claude Code",
  "main": "dist/main/index.js",
  "scripts": {
    "dev": "electron-vite dev",
    "build": "electron-vite build",
    "preview": "electron-vite preview",
    "lint": "eslint src --ext .ts,.tsx",
    "test": "vitest",
    "pack": "electron-builder --dir",
    "dist": "electron-builder",
    "dist:mac": "electron-builder --mac",
    "dist:win": "electron-builder --win",
    "dist:linux": "electron-builder --linux"
  },
  "build": {
    "appId": "com.codingbuddy.app",
    "files": [
      "dist/**/*",
      "package.json"
    ]
  },
  "keywords": ["electron", "desktop", "pet", "animation"],
  "author": "CodingBuddy Team",
  "license": "MIT"
}
```

**Step 3: 安装 electron-builder**

```bash
npm install -D electron-builder
```

**Step 4: 创建应用图标**

创建占位符图标文件:

```bash
# macOS
mkdir -p assets/icons
touch assets/icons/icon.icns

# Windows
touch assets/icons/icon.ico

# Linux
touch assets/icons/icon.png
```

**Step 5: 测试打包**

```bash
npm run dist:mac
```

预期: 在 `release` 目录生成 `.dmg` 文件

**Step 6: 提交**

```bash
git add .
git commit -m "feat: add electron-builder configuration for packaging"
```

---

## 完成清单

完成所有任务后，确保：

- [x] 所有测试通过 (`npm test`)
- [x] 应用可以正常启动 (`npm run dev`)
- [x] 窗口可以拖拽且始终在顶部
- [x] WebSocket 服务器可以接收 Hook 事件
- [x] 状态正确转换并触发动画
- [x] 配置可以持久化保存
- [x] 应用可以打包成安装包

## 下一步

完成实施计划后，可以添加以下增强功能：

1. **日志解析备选方案** - 实现 LogCollector 作为 Hooks 的备用方案
2. **自定义角色上传** - 实现角色配置验证和上传功能
3. **设置界面** - 添加完整的设置面板
4. **性能优化** - 实现资源缓存和内存管理
5. **错误恢复** - 添加看门狗和崩溃恢复机制

---

**实施计划完成！准备执行。**

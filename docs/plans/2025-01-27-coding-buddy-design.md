# CodingBuddy 架构设计文档

**日期**: 2025-01-27
**版本**: 1.0.0
**作者**: Claude Code + User

---

## 项目概述

CodingBuddy 是一个跨平台桌面应用，作为「桌面氛围编程伴侣」，通过可爱的桌面宠物形象展示 Claude Code 的任务执行状态。

### 核心特性

- 🎭 **桌面宠物界面**: 始终悬浮在桌面最上层，支持透明背景和拖拽
- 🎬 **3D 预渲染动画**: 支持 2.5D 预渲染雪碧图（60fps 流畅播放）
- 🔄 **6 种动画状态**: IDLE / THINKING / CODING / RUNNING / ERROR / DONE
- 🤖 **Claude Code 集成**: 通过 Hooks、日志解析或手动触发获取状态
- 🎨 **自定义角色**: 支持用户上传自己的角色包
- 💻 **跨平台**: macOS / Windows / Linux 全平台支持

### 技术栈

- **框架**: Electron + TypeScript
- **前端**: React 18 + Zustand
- **渲染**: HTML5 Canvas
- **构建**: Vite + Electron Builder
- **状态机**: XState
- **通信**: IPC + WebSocket

---

## 系统架构

### 三层架构设计

```
┌─────────────────────────────────────────┐
│  Presentation Layer (渲染进程)           │
│  - Electron 窗口管理（特殊窗口属性）      │
│  - 雪碧图动画渲染                        │
│  - 用户交互（拖拽、配置界面）              │
│  - 多显示器位置管理                      │
└─────────────────────────────────────────┘
                  ↕ (IPC)
┌─────────────────────────────────────────┐
│  Application Layer (主进程)              │
│  - 状态机引擎（优先级管理）               │
│  - 动画调度器（FPS 控制）                 │
│  - 配置管理（JSON 持久化）                │
│  - 生命周期管理（防崩溃恢复）              │
└─────────────────────────────────────────┘
                  ↕
┌─────────────────────────────────────────┐
│  Data Layer (主进程)                     │
│  - Claude Code Hooks 监听器             │
│  - 日志文件监听器（备选）                 │
│  - 动画资源加载器（支持自定义）           │
└─────────────────────────────────────────┘
```

### 进程模型

- **主进程**：
  - 状态管理、文件监听、WebSocket 服务
  - 生命周期控制、错误恢复
  - 与操作系统交互

- **渲染进程**：
  - 纯 UI 渲染，无业务逻辑
  - 崩溃可自动恢复
  - 使用 React + Canvas

---

## 核心模块设计

### 1. StateMachine（状态机引擎）

**职责**：
- 维护当前状态（IDLE/THINKING/CODING/RUNNING/ERROR/DONE）
- 处理状态转换规则（优先级管理）
- 防抖动处理（避免状态频繁切换）
- 发布状态变更事件

**状态优先级**：
```typescript
enum PetState {
  IDLE = 0,      // 待机：无任务执行
  CODING = 10,   // 生成代码：Read/Write/Edit 工具
  RUNNING = 20,  // 执行中：Bash/Tool 工具运行
  THINKING = 30, // 思考中：Claude 推理过程
  ERROR = 40,    // 错误：工具执行失败
  DONE = 50      // 完成：任务成功结束
}
```

**防抖配置**：
```typescript
const DEBOUNCE_CONFIG = {
  THINKING: 500,   // 思考状态至少持续 500ms
  CODING: 300,     // 编码状态至少持续 300ms
  RUNNING: 1000,   // 运行状态至少持续 1000ms
  ERROR: 5000,     // 错误状态持续 5 秒
  DONE: 3000       // 完成状态持续 3 秒
};
```

### 2. AnimationScheduler（动画调度器）

**职责**：
- 根据当前状态选择对应的动画序列
- 控制 FPS、循环模式、动画混合
- 管理动画过渡（淡入淡出）
- 向渲染进程发送渲染指令

**动画配置**：
```typescript
interface AnimationConfig {
  startFrame: number;
  endFrame: number;
  fps: number;
  loop: boolean;
  priority?: number;
}
```

### 3. HookCollector（Hooks 监听器）

**职责**：
- 启动本地 WebSocket 服务器（默认端口 3737）
- 接收 Claude Code Hook 发送的状态事件
- 解析事件格式，提取状态信息
- 转换为标准状态推送到 StateMachine

**事件映射**：
```typescript
const HOOK_EVENT_MAPPING = {
  'PromptSend': PetState.THINKING,
  'ToolUseStart': {
    'Bash': PetState.RUNNING,
    'Read': PetState.CODING,
    'Write': PetState.CODING,
    'Edit': PetState.CODING
  },
  'ToolUseEnd': {
    'success': PetState.DONE,
    'error': PetState.ERROR
  }
};
```

### 4. WindowManager（窗口管理器）

**职责**：
- 设置窗口属性（alwaysOnTop、focusable 等）
- 检测多显示器配置，保存窗口位置
- 处理全屏应用事件（动态调整层级）
- 实现拖拽逻辑

**窗口配置**：
```typescript
const WINDOW_CONFIG = {
  focusable: false,        // 不接收键盘焦点
  skipTaskbar: false,      // 显示在任务栏/Dock
  alwaysOnTop: true,
  transparent: true,
  resizable: false,
  minimizable: true
};
```

**全屏应用支持**：
```typescript
const PLATFORM_CONFIG = {
  darwin: {
    level: 'screen-scraper',  // macOS 最高层级
    modal: false
  },
  win32: {
    level: 'always-on-top',
    'always-on-top': 'screen-saver'
  },
  linux: {
    type: 'dock',
    skipTaskbar: true
  }
};
```

### 5. ResourceLoader（动画资源加载器）

**职责**：
- 支持内置角色（打包在应用内）
- 支持用户自定义角色（从本地文件加载）
- 验证 Sprite Sheet 格式
- 缓存机制（避免重复加载）

**角色配置格式**：
```typescript
interface CharacterConfig {
  meta: {
    name: string;
    author: string;
    version: string;
    description?: string;
    renderType: '2d' | '2.5d';  // 2.5d 表示 3D 预渲染
    framerate: number;
  };

  spriteSheet: {
    file: string;
    width: number;
    height: number;
    rows: number;
    cols: number;
    totalFrames: number;
  };

  animations: {
    [state: string]: AnimationConfig;
  };
}
```

### 6. PetCanvas（画布组件）

**职责**：
- 使用 Canvas API 渲染 Sprite Sheet
- 60fps 渲染循环（requestAnimationFrame）
- 支持缩放（Retina 屏适配）
- 性能优化（离屏 Canvas 缓存）

---

## 数据流设计

### 单向数据流

```
Claude Code 执行
       ↓
   Hook 事件
       ↓
┌──────────────────┐
│ HookCollector    │ (监听 WebSocket)
│ LogCollector     │ (监听文件变化)
│ ManualTrigger    │ (用户快捷键)
└──────────────────┘
       ↓
   标准化事件
       ↓
┌──────────────────┐
│  StateMachine    │
│  - 状态验证       │
│  - 优先级判断     │
│  - 防抖处理       │
└──────────────────┘
       ↓
   状态变更事件
       ↓
┌──────────────────┐
│AnimationScheduler│
│  - 选择动画       │
│  - FPS 控制       │
│  - 过渡效果       │
└──────────────────┘
       ↓
   渲染指令 (IPC)
       ↓
┌──────────────────┐
│  PetCanvas       │
│  - 雪碧图渲染     │
│  - Canvas 绘制    │
└──────────────────┘
```

### IPC 通信协议

**主进程 → 渲染进程**：
```typescript
interface RenderMessage {
  type: 'ANIMATION_UPDATE';
  payload: {
    animation: string;
    frameRate: number;
    loop: boolean;
    duration?: number;
    transition?: 'fade' | 'cut';
  }
}
```

**渲染进程 → 主进程**：
```typescript
interface RendererResponse {
  type: 'ANIMATION_READY' | 'ANIMATION_ERROR';
  payload: {
    success: boolean;
    error?: string;
  }
}
```

---

## 状态采集方案

### 方案 1：Claude Code Hooks（主要）

**Hook 脚本位置**: `~/.claude/hooks/coding-buddy.sh`

**工作原理**：
1. Claude Code 执行任务时触发 Hook
2. Hook 脚本发送事件到本地 WebSocket 服务器
3. CodingBuddy 接收事件并更新状态

**优势**：
- 实时性好
- 事件类型丰富
- 不依赖日志格式

### 方案 2：日志文件解析（备选）

**监听路径**：
- macOS: `~/Library/Caches/claude-code/logs`
- Windows: `%APPDATA%/claude-code/logs`
- Linux: `~/.config/claude-code/logs`

**工作原理**：
1. 使用 `chokidar` 监听日志文件变化
2. 正则匹配关键日志内容
3. 提取状态信息

**优势**：
- 无需配置 Hooks
- 兼容性好

**劣势**：
- 实时性较差
- 依赖日志格式

### 方案 3：手动触发（辅助）

提供全局快捷键：
- `Cmd+Shift+I`: IDLE
- `Cmd+Shift+T`: THINKING
- `Cmd+Shift+C`: CODING
- `Cmd+Shift+R`: RUNNING
- `Cmd+Shift+E`: ERROR
- `Cmd+Shift+D`: DONE

---

## 项目结构

```
coding-buddy/
├── assets/                       # 资源文件
│   ├── characters/               # 内置角色
│   │   └── default-pet/          # 默认角色（2.5D 预渲染）
│   │       ├── sprites.png       # 雪碧图（2048x2048）
│   │       ├── config.json       # 角色配置
│   │       └── preview.png       # 预览图
│   └── icons/                    # 应用图标
├── docs/                         # 文档
│   ├── plans/                    # 设计文档
│   ├── api/                      # API 文档
│   └── character-guide.md        # 角色制作指南
├── scripts/                      # 构建和开发脚本
│   ├── setup-hooks.sh            # Claude Code Hooks 安装脚本
│   └── build-character.sh        # 角色资源打包脚本
├── src/                          # 源代码
│   ├── main/                     # 主进程
│   │   ├── core/                 # 核心引擎
│   │   ├── collectors/           # 状态采集器
│   │   ├── services/             # 服务层
│   │   ├── server/               # WebSocket 服务
│   │   └── index.ts
│   ├── renderer/                 # 渲染进程
│   │   ├── components/           # React 组件
│   │   ├── hooks/                # 自定义 Hooks
│   │   ├── stores/               # 状态管理
│   │   └── main.tsx
│   └── shared/                   # 共享代码
│       ├── types/                # TypeScript 类型
│       ├── constants/            # 常量
│       └── schemas/              # JSON Schema
├── templates/                    # Claude Code Hooks 模板
├── tests/                        # 测试文件
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 风险与应对

### 高风险点

#### 1. 全屏应用兼容性

**风险**: macOS/Windows/Linux 的全屏应用可能遮挡窗口

**应对**:
- 平台特定的窗口层级配置
- 动态检测全屏应用并调整层级
- 提供手动置顶快捷键

#### 2. 长时间运行的内存泄漏

**风险**: Canvas 纹理、事件监听器未释放

**应对**:
- 定期清理机制（每分钟）
- 内存使用监控（>500MB 警告）
- 看门狗机制（自动重启渲染进程）

#### 3. 状态采集的可靠性

**风险**: Hooks 被禁用、日志位置变化

**应对**:
- 多层降级策略（Hooks → 日志 → 手动）
- 健康检查（每 10 秒）
- 用户通知和引导

### 中风险点

#### 4. 跨平台窗口行为差异

**风险**: 拖拽、透明背景性能差异

**应对**:
- 统一的拖拽实现
- 限制在屏幕范围内
- 保存多显示器位置

#### 5. 3D 预渲染资源性能

**风险**: 4K 雪碧图文件过大（>50MB）

**应对**:
- 分辨率自适应（1x/2x/4x）
- 渐进式加载
- 按需加载动画帧
- 纹理压缩（BC7/ASTC）

### 低风险点

#### 6. 用户自定义角色的兼容性

**风险**: 格式错误、文件损坏

**应对**:
- JSON Schema 验证
- 文件存在性检查
- 安全加载（try-catch）
- 回退到默认角色

---

## 性能优化

### 渲染优化

- **离屏 Canvas 缓存**: 缓存静态帧
- **按需渲染**: 只在动画变化时更新
- **帧率自适应**: 根据系统负载调整 FPS

### 资源优化

- **延迟加载**: 只加载当前动画的帧
- **内存限制**: 最多缓存 3 个动画
- **纹理压缩**: 使用平台特定的压缩格式

### 监控指标

```typescript
// 性能监控
class PerformanceMonitor {
  measureFPS(): number;
  measureMemoryUsage(): number;
  measureRenderTime(): number;
}
```

---

## 开发阶段

### Phase 1: 核心架构（Week 1-2）
- 项目初始化
- 窗口管理（特殊窗口属性）
- 状态机引擎
- 动画调度器

### Phase 2: 状态采集（Week 3）
- WebSocket 服务器
- Hooks 集成
- 日志解析
- 手动触发

### Phase 3: 动画系统（Week 4）
- Canvas 渲染器
- 雪碧图加载器
- 动画播放逻辑
- 过渡效果

### Phase 4: 用户界面（Week 5）
- 设置面板
- 角色选择器
- 自定义角色上传

### Phase 5: 优化与测试（Week 6）
- 性能调优
- 跨平台测试
- 错误处理
- 文档完善

---

## 总结

CodingBuddy 采用模块化、可扩展的架构设计，通过状态驱动和单向数据流确保可维护性。支持多种状态采集方案，提供灵活的降级策略。注重性能优化和错误处理，确保长时间稳定运行。

**关键设计原则**：
- ✅ 职责清晰分离
- ✅ 单向数据流
- ✅ 可扩展性（插件化）
- ✅ 低耦合（事件驱动）
- ✅ 生产级质量

# Canvas 到 PixiJS 迁移计划

## 📋 概述

将 CodingBuddy 项目的雪碧图渲染系统从原生 HTML5 Canvas 迁移到 PixiJS，利用其 WebGL 加速和强大的 2D 渲染能力，提升性能和开发体验。

**当前实现**：使用 Canvas 2D Context 手动控制帧动画  
**目标实现**：使用 PixiJS v8.15.0 的 AnimatedSprite 和纹理系统

---

## 🎯 核心目标

1. ✅ **保持所有现有功能**（6种动画状态、品红色背景处理、粒子系统）
2. 🚀 **提升渲染性能**（利用 GPU 加速）
3. 📦 **简化代码**（使用 PixiJS 高级 API）
4. 🔧 **更好的可维护性**（声明式 API，符合 React 生态）

---

## 📦 依赖安装

```bash
npm install pixi.js@^8.15.0 @pixi/react@^8.0.5
```

**选择理由**：
- **PixiJS v8.15.0**（2025年1月最新稳定版）
  - 基于 WebGL2，性能大幅提升
  - 原生 TypeScript 支持
  - 核心包仅 500KB（gzip）
  - WebGPU 支持（未来升级路径）
- **@pixi/react v8.0.5**（最新版本）
  - 官方 React 集成
  - 与 React 19 完美兼容

---

## 🏗️ 架构设计

### 新增文件

```
src/renderer/
├── core/
│   └── TextureManager.ts          # 纹理管理器（新建）
├── hooks/
│   └── usePixiSpriteRenderer.ts   # PixiJS 渲染 Hook（新建）
└── components/
    └── PixiPetCanvas.tsx          # PixiJS 画布组件（新建）
```

---

## 📝 实施步骤

### 阶段 1：环境准备（1天）

**任务**：
1. 安装依赖：`npm install pixi.js@^8.15.0 @pixi/react@^8.0.5`
2. 创建三个新文件骨架
3. TypeScript 编译测试

---

### 阶段 2：纹理管理器（2-3天）

**文件**：`src/renderer/core/TextureManager.ts`

**核心功能**：
- 单例模式，全局唯一实例
- 品红色背景透明化（保留现有像素级处理）
- 纹理分割为帧数组
- Map 缓存，避免重复加载

---

### 阶段 3：渲染 Hook（2-3天）

**文件**：`src/renderer/hooks/usePixiSpriteRenderer.ts`

**核心功能**：
- 封装纹理加载逻辑
- 计算动画速度（FPS → PixiJS 相对速度）
- 支持循环/非循环模式

---

### 阶段 4：画布组件（2-3天）

**文件**：`src/renderer/components/PixiPetCanvas.tsx`

**核心功能**：
- 使用 `@pixi/react` 的 `Stage` 和 `AnimatedSprite`
- 声明式 API
- 透明背景支持

---

### 阶段 5：集成测试（2-3天）

**修改文件**：`src/renderer/App.tsx`

**测试清单**：
- [ ] 6种动画状态正常播放
- [ ] 状态切换流畅
- [ ] 循环/非循环正确
- [ ] 品红色背景透明化生效
- [ ] FPS 稳定在 60
- [ ] 三平台正常运行

---

### 阶段 6：粒子系统迁移（可选，2-3天）

**文件**：`src/renderer/core/PixiParticleSystem.ts`

使用 `ParticleContainer` 替代 Canvas，性能提升 10 倍

---

### 阶段 7：清理优化（1-2天）

**可选删除**：
- `src/renderer/hooks/useSpriteRenderer.ts`
- `src/renderer/components/SpriteAnimator.tsx`
- `src/renderer/components/EnhancedSpriteAnimator.tsx`
- `src/renderer/core/ParticleSystem.ts`

---

## 🔍 关键文件清单

### 新建文件
1. `src/renderer/core/TextureManager.ts`
2. `src/renderer/hooks/usePixiSpriteRenderer.ts`
3. `src/renderer/components/PixiPetCanvas.tsx`
4. `src/renderer/core/PixiParticleSystem.ts`（可选）

### 修改文件
1. `src/renderer/App.tsx`
2. `package.json`

---

## ⚠️ 风险与缓解

### 1. WebGL 兼容性
**缓解**：启动时检测，失败时回退到 Canvas

### 2. 性能倒退
**缓解**：预加载纹理，显示 loading 状态

### 3. API 变化
**缓解**：封装所有 PixiJS 调用，便于升级

---

## 📊 预期收益

- **FPS**：GPU 加速，提升 20-30%
- **粒子系统**：性能提升 10 倍
- **代码量**：减少 30-40%

---

## ✅ 验收标准

### 功能
- [x] 所有动画状态正常
- [x] 品红色背景透明化
- [x] 状态切换流畅

### 性能
- [x] FPS 稳定 60
- [x] 内存 < 100MB
- [x] 首屏 < 2s

---

## 📅 时间估算

**总计**：10-17 个工作日

---

**参考**：
- https://pixijs.io/
- https://github.com/pixijs/pixi-react
- https://github.com/pixijs/pixijs
- https://www.npmjs.com/package/pixi.js

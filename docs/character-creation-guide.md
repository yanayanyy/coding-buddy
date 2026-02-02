# 角色包制作完整指南

本指南将帮助你创建和自定义 CodingBuddy 的角色包。

## 目录

1. [角色包结构](#角色包结构)
2. [基础配置](#基础配置)
3. [精灵图制作](#精灵图制作)
4. [使用 AI 生成角色](#使用-ai-生成角色)
5. [高级处理功能](#高级处理功能)
6. [测试和验证](#测试和验证)
7. [常见问题](#常见问题)

---

## 角色包结构

一个完整的角色包包含以下文件：

```
my-character/
├── config.json          # 角色配置文件
├── sprites.jpg          # 精灵图（也可以是 .png）
└── preview.png          # 预览图（可选）
```

### 配置文件示例

```json
{
  "meta": {
    "name": "我的角色",
    "author": "你的名字",
    "version": "1.0",
    "description": "角色描述",
    "renderType": "2.5d",
    "framerate": 60,
    "schemaVersion": "2.0"
  },
  "spriteSheet": {
    "file": "sprites.jpg",
    "width": 1024,
    "height": 896,
    "rows": 7,
    "cols": 8,
    "totalFrames": 56
  },
  "animations": {
    "idle": {
      "startFrame": 0,
      "endFrame": 7,
      "fps": 10,
      "loop": true,
      "priority": 1
    },
    "coding": {
      "startFrame": 8,
      "endFrame": 15,
      "fps": 15,
      "loop": true,
      "priority": 10
    }
  }
}
```

---

## 基础配置

### meta 字段

| 字段 | 类型 | 必需 | 说明 |
|------|------|------|------|
| `name` | string | ✅ | 角色名称 |
| `author` | string | ✅ | 作者名称 |
| `version` | string | ✅ | 版本号 |
| `description` | string | ❌ | 角色描述 |
| `renderType` | string | ✅ | `2d` 或 `2.5d` |
| `framerate` | number | ✅ | 目标帧率（推荐 60） |
| `schemaVersion` | string | ❌ | `1.0`（默认）或 `2.0`（支持高级功能） |

### spriteSheet 字段

| 字段 | 类型 | 必需 | 说明 |
|------|------|------|------|
| `file` | string | ✅ | 精灵图文件名 |
| `width` | number | ✅ | 精灵图总宽度（像素） |
| `height` | number | ✅ | 精灵图总高度（像素） |
| `rows` | number | ✅ | 行数 |
| `cols` | number | ✅ | 列数 |
| `totalFrames` | number | ✅ | 总帧数（应该等于 rows × cols） |

### animations 字段

每个动画状态包含：

| 字段 | 类型 | 必需 | 说明 |
|------|------|------|------|
| `startFrame` | number | ✅ | 起始帧索引（从 0 开始） |
| `endFrame` | number | ✅ | 结束帧索引 |
| `fps` | number | ✅ | 播放帧率 |
| `loop` | boolean | ✅ | 是否循环播放 |
| `priority` | number | ❌ | 优先级（用于状态切换） |

---

## 精灵图制作

### 标准格式

- **尺寸**: 1024 × 896 像素
- **网格**: 8 列 × 7 行 = 56 帧
- **单帧**: 128 × 128 像素
- **背景**: 纯品红色 (#FF00FF)

### 背景颜色

使用纯品红色（RGB: 255, 0, 255）作为背景：

```json
"processing": {
  "chromaKey": {
    "algorithm": "classic",
    "targetColor": { "r": 255, "g": 0, "b": 255 },
    "tolerance": 30
  }
}
```

### 动画状态推荐

一个标准的角色应包含以下动画：

| 状态 | 帧范围 | 说明 |
|------|--------|------|
| `idle` | 0-7 | 待机/呼吸动画 |
| `coding` | 8-15 | 编程/工作状态 |
| `happy` | 16-23 | 开心/庆祝 |
| `thinking` | 24-31 | 思考 |
| `sad` | 32-39 | 难过/疲劳 |
| `surprised` | 40-47 | 惊讶 |
| `walking` | 48-55 | 移动 |

---

## 使用 AI 生成角色

### 推荐 AI 工具

- **Midjourney**: 艺术质量高
- **DALL-E 3**: 理解能力强
- **Stable Diffusion**: 开源可定制
- **Adobe Firefly**: 商业安全

### 基础提示词模板

```
Create a sprite sheet for a 2D game character:

Character: [你的角色描述，例如 "a cute floating robot"]

Sprite Sheet Layout:
- Total size: 1024x896 pixels
- Grid layout: 8 columns x 7 rows = 56 frames total
- Each frame: 128x128 pixels
- Background: Pure magenta (#FF00FF)

Animation States:
- Idle (Frames 0-7): Standing/breathing
- Coding (Frames 8-15): Working on computer
- Happy (Frames 16-23): Celebrating
- Thinking (Frames 24-31): Pondering
- Sad (Frames 32-39): Tired/sad
- Surprised (Frames 40-47): Shocked
- Walking (Frames 48-55): Moving

Style:
- Clean 2D pixel art or vector style
- Consistent design across all frames
- Smooth animation
- No anti-aliasing on edges
- Character centered in each frame
```

### AI 生成后的处理

1. **背景纯化**: 确保背景是纯品红色
2. **网格对齐**: 调整帧间距为均匀的 128px
3. **质量优化**: 如需要，可以转换为 JPG 以减小文件大小

---

## 高级处理功能

从 schemaVersion 2.0 开始，角色包支持高级处理功能。

### 色键处理（Chroma Key）

支持 4 种色键算法：

#### 1. Classic（经典）

适合纯色背景，与现有方法兼容：

```json
{
  "processing": {
    "chromaKey": {
      "algorithm": "classic",
      "targetColor": { "r": 255, "g": 0, "b": 255 },
      "tolerance": 30
    }
  }
}
```

#### 2. YUV（推荐）

适合精确颜色匹配，边缘质量更好：

```json
{
  "processing": {
    "chromaKey": {
      "algorithm": "yuv",
      "targetColor": { "r": 255, "g": 0, "b": 255 },
      "tolerance": 30,
      "feathering": 0.2
    }
  }
}
```

#### 3. HSL

适合高饱和度颜色：

```json
{
  "processing": {
    "chromaKey": {
      "algorithm": "hsl",
      "targetColor": { "r": 255, "g": 0, "b": 255 },
      "tolerance": 30
    }
  }
}
```

#### 4. Aggressive（激进）

适合 AI 生成的图像，容差更大：

```json
{
  "processing": {
    "chromaKey": {
      "algorithm": "aggressive",
      "targetColor": { "r": 255, "g": 0, "b": 255 },
      "tolerance": 50
    }
  }
}
```

### 网格线移除

如果你的精灵图包含 AI 工具生成的网格线：

```json
{
  "processing": {
    "gridRemoval": {
      "enabled": true,
      "threshold": 30,
      "maxLineWidth": 10
    }
  }
}
```

### 分辨率适配

自动缩放非标准分辨率的精灵图：

```json
{
  "processing": {
    "resolution": {
      "targetWidth": 512,
      "targetHeight": 0,
      "quality": "high",
      "maintainAspectRatio": true
    }
  }
}
```

### 性能优化

使用 ImageBitmap 预渲染以提升性能：

```json
{
  "processing": {
    "optimization": {
      "useImageBitmap": true,
      "bitmapMode": "currentAnimation",
      "cacheSizeLimit": 100
    }
  }
}
```

---

## 测试和验证

### 使用配置验证器

在应用中使用 `ConfigValidator` 组件来验证你的配置：

1. 打开设置面板
2. 进入"角色包验证"
3. 上传你的精灵图和 config.json
4. 查看验证报告

### 常见验证错误

#### ❌ FRAME_COUNT_MISMATCH

总帧数与行列数不匹配。

**解决方法**: 确保 `totalFrames` = `rows` × `cols`

#### ❌ INVALID_START_FRAME

起始帧超出范围。

**解决方法**: 检查 `startFrame` 是否在 0 到 `totalFrames - 1` 之间

#### ❌ IMAGE_WIDTH_MISMATCH

图片实际宽度与配置不符。

**解决方法**: 更新配置或使用 `resolution.targetWidth` 自动缩放

---

## 常见问题

### Q: 如何制作没有品红色背景的角色？

A: 使用 `processing.chromaKey` 配置指定你的背景色：

```json
{
  "processing": {
    "chromaKey": {
      "algorithm": "yuv",
      "targetColor": { "r": 0, "g": 255, "b": 0 },
      "tolerance": 30
    }
  }
}
```

### Q: AI 生成的边缘有锯齿怎么办？

A: 使用 `feathering` 参数进行边缘柔化：

```json
{
  "processing": {
    "chromaKey": {
      "algorithm": "yuv",
      "targetColor": { "r": 255, "g": 0, "b": 255 },
      "tolerance": 40,
      "feathering": 0.3
    }
  }
}
```

### Q: 如何支持高清精灵图？

A: 使用 `resolution` 配置自动缩放：

```json
{
  "processing": {
    "resolution": {
      "targetWidth": 512,
      "targetHeight": 0,
      "quality": "high"
    }
  }
}
```

### Q: 我的角色动画播放不流畅

A: 检查以下几点：

1. 确保 `meta.framerate` 设置为 60
2. 检查每个动画的 `fps` 是否合理
3. 使用 `optimization.useImageBitmap` 提升性能

### Q: 如何调试角色包？

A: 使用以下方法：

1. 使用 `ConfigValidator` 检查配置
2. 使用 `SpritePreviewPanel` 预览动画
3. 查看浏览器控制台的错误信息
4. 逐个测试每个动画状态

---

## 示例角色包

项目包含以下示例角色包：

- `default-pet`: 派蒙（基础示例）
- `examples/basic-magenta`: 基础品红色背景
- `examples/advanced-chroma`: 高级色键处理
- `examples/with-grid`: 网格线移除示例

---

## 更多资源

- [AI 提示词模板](./ai-prompt-templates.md)
- [配置 API 参考](./character-config-api.md)
- [社区角色包仓库](https://github.com/coding-buddy/characters)

---

## 贡献

欢迎分享你的角色包！提交 PR 到 [characters](https://github.com/coding-buddy/characters) 仓库。

---

**祝你创作愉快！** 🎨

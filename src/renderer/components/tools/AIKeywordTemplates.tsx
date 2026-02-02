/**
 * AI 提示词模板组件
 *
 * 提供 AI 生成角色包的标准提示词模板，帮助用户使用 AI 工具制作角色。
 */

import React, { useState } from 'react';

interface PromptTemplate {
  name: string;
  description: string;
  prompt: string;
  tips: string[];
}

const promptTemplates: PromptTemplate[] = [
  {
    name: '基础角色精灵图',
    description: '生成一个简单的角色精灵图，包含多个动画状态',
    prompt: `Create a sprite sheet for a 2D game character with the following specifications:

Character Description: [描述你的角色，例如：a cute floating pet]

Sprite Sheet Layout:
- Total size: 1024x896 pixels
- Grid layout: 8 columns x 7 rows = 56 frames total
- Each frame: 128x128 pixels
- Background: Pure magenta (#FF00FF) for chroma keying

Animation States (frame ranges):
- Idle (Frames 0-7): Character standing/breathing naturally
- Walking (Frames 8-15): Character walking animation
- Running (Frames 16-23): Character running
- Jumping (Frames 24-31): Character jumping up
- Attacking (Frames 32-39): Character attacking action
- Hit/Damage (Frames 40-47): Character taking damage
- Celebrating (Frames 48-55): Character victory/celebration

Style Requirements:
- Clean, simple 2D pixel art or vector style
- Consistent character design across all frames
- Smooth animation transitions
- Clear silhouette, easy to recognize
- No anti-aliasing on edges (for clean chroma keying)
- Character should be centered in each frame

Color Palette:
- Use vibrant, distinct colors
- Avoid colors similar to magenta (#FF00FF)
- Good contrast for visibility

Output:
- Single sprite sheet image (JPG or PNG)
- Each animation in its designated frame range`,
    tips: [
      '使用高对比度的颜色，避免使用品红色',
      '保持角色在每个帧中居中',
      '确保动画流畅，帧之间有连续性',
      '避免使用抗锯齿，以便更好地进行色键处理',
    ],
  },
  {
    name: '2.5D 立体角色',
    description: '生成立体感的 2.5D 角色精灵图',
    prompt: `Create a 2.5D style sprite sheet for a game character:

Character: [描述你的角色]

Perspective: Isometric or slightly angled 2.5D view

Sprite Sheet:
- Size: 1024x896 (8x7 grid, 56 frames)
- Background: Magenta #FF00FF
- Frame size: 128x128 pixels

Animation States:
1. Idle (frames 0-7): Subtle breathing/float movement
2. Active (frames 8-15): Working/active state
3. Happy (frames 16-23): Celebrating/positive reaction
4. Thinking (frames 24-31): Pondering/processing
5. Sad/Tired (frames 32-39): Low energy state
6. Surprised (frames 40-47): Shocked/sudden reaction
7. Walking (frames 48-55): Movement animation

2.5D Style Guidelines:
- Use shading to create depth
- Slight angle/perspective for dimensionality
- Consistent lighting direction
- Front-facing or slight 3/4 view
- Outline/shadow for ground contact

Avoid:
- Pure magenta in the character
- Gradient backgrounds
- Complex shadows that blend with background`,
    tips: [
      '添加阴影和高光来增强立体感',
      '保持光源方向一致',
      '使用轮廓线让角色更清晰',
      '2.5D 视角通常是从上方 45 度角观察',
    ],
  },
  {
    name: '像素艺术风格',
    description: '生成复古像素艺术风格的角色',
    prompt: `Create a pixel art character sprite sheet:

Character: [描述你的角色]

Pixel Art Style:
- Retro pixel art aesthetic
- Limited color palette (8-16 colors)
- Clean pixel edges, no anti-aliasing
- Each pixel should be clearly defined

Sprite Sheet:
- Size: 1024x896 (8x7 grid, 56 frames)
- Background: Magenta #FF00FF
- Frame size: 128x128 pixels
- Pixel size: Consider 2x or 4x pixel scaling

Animations:
- Idle (0-7): Breathing/bobbing
- Walk (8-15): 8-frame walk cycle
- Run (16-23): Fast run cycle
- Jump (24-31): Jump up and down
- Attack (32-39): Attack animation
- Hurt (40-47): Damage reaction
- Victory (48-55): Win pose

Pixel Art Best Practices:
- Use consistent line width
- Limited colors for each frame
- Clear silhouette at small sizes
- Dithering for shading (optional)
- No blurring or gradients`,
    tips: [
      '使用限制的调色板，每帧不超过 16 色',
      '避免使用渐变和模糊',
      '像素边缘应该清晰锐利',
      '考虑使用 2x 或 4x 像素缩放以提高可读性',
    ],
  },
  {
    name: '带网格的精灵图（用于测试）',
    description: '生成带网格线的精灵图，用于测试网格移除功能',
    prompt: `Create a sprite sheet with visible grid lines for testing:

Character: [描述你的角色]

Grid Specifications:
- Draw dark grid lines between frames
- Grid line color: Dark gray or black (#222222)
- Grid line width: 1-2 pixels
- Horizontal lines every 128 pixels
- Vertical lines every 128 pixels

Sprite Sheet:
- Size: 1024x896 pixels (8x7 grid)
- Each frame: 128x128 pixels
- Background: Magenta #FF00FF with grid overlay
- Total: 56 frames

Animations:
Same as standard sprite sheet (Idle, Walk, Run, etc.)

Purpose:
The grid lines should be clearly visible between frames to test automatic grid removal algorithms. The character should NOT overlap with the grid lines.`,
    tips: [
      '网格线应该深色且清晰可见',
      '确保网格线不会遮挡角色',
      '网格线应该在帧与帧之间',
      '此模板用于测试网格移除功能',
    ],
  },
];

export const AIKeywordTemplates: React.FC = () => {
  const [selectedTemplate, setSelectedTemplate] = useState<PromptTemplate>(promptTemplates[0]);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(selectedTemplate.prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'system-ui' }}>
      <h2>AI 角色生成提示词模板</h2>
      <p style={{ color: '#666', marginBottom: '20px' }}>
        选择一个模板，复制提示词到 AI 工具（如 Midjourney、DALL-E、Stable Diffusion）生成角色精灵图
      </p>

      {/* 模板选择 */}
      <div style={{ marginBottom: '20px' }}>
        <h3>选择模板:</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {promptTemplates.map((template) => (
            <button
              key={template.name}
              onClick={() => setSelectedTemplate(template)}
              style={{
                padding: '15px',
                textAlign: 'left',
                backgroundColor: selectedTemplate.name === template.name ? '#e3f2fd' : '#f5f5f5',
                border: `2px solid ${selectedTemplate.name === template.name ? '#2196f3' : '#ddd'}`,
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              <div style={{ fontWeight: 'bold', fontSize: '16px' }}>{template.name}</div>
              <div style={{ fontSize: '14px', color: '#666', marginTop: '5px' }}>
                {template.description}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* 提示词预览 */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <h3>提示词:</h3>
          <button
            onClick={handleCopy}
            style={{
              padding: '8px 16px',
              backgroundColor: copied ? '#4caf50' : '#2196f3',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            {copied ? '✓ 已复制' : '📋 复制提示词'}
          </button>
        </div>
        <textarea
          readOnly
          value={selectedTemplate.prompt}
          style={{
            width: '100%',
            minHeight: '400px',
            padding: '15px',
            fontFamily: 'monospace',
            fontSize: '14px',
            border: '2px solid #ddd',
            borderRadius: '8px',
            resize: 'vertical',
            backgroundColor: '#fafafa',
          }}
        />
      </div>

      {/* 使用技巧 */}
      <div>
        <h3>使用技巧:</h3>
        <ul style={{ lineHeight: '1.8' }}>
          {selectedTemplate.tips.map((tip, index) => (
            <li key={index}>{tip}</li>
          ))}
        </ul>
      </div>

      {/* 通用建议 */}
      <div style={{ marginTop: '30px', padding: '15px', backgroundColor: '#e3f2fd', borderRadius: '8px' }}>
        <h4>通用建议:</h4>
        <ul style={{ lineHeight: '1.8', marginTop: '10px' }}>
          <li>将提示词中的 [描述你的角色] 替换为具体的角色描述</li>
          <li>
            AI 生成的图像可能需要后期处理（Photoshop、GIMP 等）来确保网格对齐和背景纯色
          </li>
          <li>如果 AI 生成的背景不纯，使用 higher tolerance 或 aggressive 色键算法</li>
          <li>
            对于复杂的角色，可能需要分别生成每个动画状态，然后手动组合成精灵图
          </li>
          <li>测试不同的 AI 工具，找到最适合你需求的工具</li>
        </ul>
      </div>

      {/* 推荐工具 */}
      <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#fff3e0', borderRadius: '8px' }}>
        <h4>推荐的 AI 图像生成工具:</h4>
        <ul style={{ lineHeight: '1.8', marginTop: '10px' }}>
          <li>
            <strong>Midjourney:</strong> 艺术质量高，适合创意风格
          </li>
          <li>
            <strong>DALL-E 3:</strong> 理解提示词能力强，适合精确控制
          </li>
          <li>
            <strong>Stable Diffusion:</strong> 开源，可本地运行，适合批量生成
          </li>
          <li>
            <strong>Adobe Firefly:</strong> 商业安全，适合专业用途
          </li>
        </ul>
      </div>
    </div>
  );
};

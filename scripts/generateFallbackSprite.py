#!/usr/bin/env python3
"""
程序化精灵图生成脚本

使用 Python Pillow 库生成基础的程序化角色精灵图。
用于测试和开发，也可以作为角色包的起点。

依赖: pip install Pillow

使用方法:
    python scripts/generateFallbackSprite.py output_path
"""

import sys
from PIL import Image, ImageDraw
import os

def generate_fallback_sprite(output_path: str = "assets/characters/fallback/sprites.jpg"):
    """
    生成一个简单的程序化角色精灵图

    Args:
        output_path: 输出文件路径
    """

    # 精灵图配置
    SHEET_WIDTH = 1024
    SHEET_HEIGHT = 896
    COLS = 8
    ROWS = 7
    FRAME_WIDTH = SHEET_WIDTH // COLS
    FRAME_HEIGHT = SHEET_HEIGHT // ROWS

    # 创建精灵图
    sprite_sheet = Image.new('RGB', (SHEET_WIDTH, SHEET_HEIGHT), color=(255, 0, 255))
    draw = ImageDraw.Draw(sprite_sheet)

    # 为每个帧生成不同的角色状态
    for row in range(ROWS):
        for col in range(COLS):
            frame_index = row * COLS + col
            x = col * FRAME_WIDTH
            y = row * FRAME_HEIGHT

            # 绘制角色（简单的小机器人）
            draw_robot_character(draw, x, y, FRAME_WIDTH, FRAME_HEIGHT, frame_index)

    # 确保输出目录存在
    os.makedirs(os.path.dirname(output_path), exist_ok=True)

    # 保存为 JPG
    sprite_sheet.save(output_path, 'JPEG', quality=95)
    print(f"✅ 精灵图已生成: {output_path}")

    # 生成对应的 config.json
    config_path = os.path.join(os.path.dirname(output_path), 'config.json')
    generate_config(config_path)
    print(f"✅ 配置文件已生成: {config_path}")

def draw_robot_character(draw: ImageDraw.ImageDraw, x: int, y: int, width: int, height: int, frame: int):
    """
    在指定位置绘制一个简单的机器人角色

    Args:
        draw: PIL ImageDraw 对象
        x: X 坐标
        y: Y 坐标
        width: 帧宽度
        height: 帧高度
        frame: 帧索引（用于动画变化）
    """

    # 中心点
    cx = x + width // 2
    cy = y + height // 2

    # 动画参数（根据帧索引变化）
    bounce = (frame % 8) * 2  # 上下浮动
    scale = 1.0 + (frame % 8) * 0.02  # 大小变化

    # 机器人颜色（避免使用品红色）
    body_color = (100, 150, 255)  # 蓝色
    eye_color = (255, 255, 100)   # 黄色
    accent_color = (255, 100, 100) # 红色

    # 身体大小
    body_size = int(40 * scale)
    eye_size = int(8 * scale)

    # 绘制身体（圆形）
    draw.ellipse(
        [cx - body_size, cy - body_size - bounce, cx + body_size, cy + body_size - bounce],
        fill=body_color,
        outline=(255, 255, 255),
        width=2
    )

    # 绘制眼睛
    draw.ellipse(
        [cx - 15, cy - 10 - bounce, cx - 15 + eye_size, cy - 10 + eye_size - bounce],
        fill=eye_color
    )
    draw.ellipse(
        [cx + 7, cy - 10 - bounce, cx + 7 + eye_size, cy - 10 + eye_size - bounce],
        fill=eye_color
    )

    # 绘制天线
    draw.line([cx, cy - body_size - bounce, cx, cy - body_size - 15 - bounce], fill=(200, 200, 200), width=2)
    draw.ellipse(
        [cx - 5, cy - body_size - 18 - bounce, cx + 5, cy - body_size - 8 - bounce],
        fill=accent_color
    )

    # 根据帧索引添加不同的动作效果
    animation_state = frame // 8

    if animation_state == 0:  # Idle: 轻微浮动
        pass  # 已经通过 bounce 实现
    elif animation_state == 1:  # Coding: 显示代码符号
        draw.text([cx - 10, cy + 20], "<>", fill=(255, 255, 255))
    elif animation_state == 2:  # Happy: 显示微笑
        draw.arc([cx - 15, cy + 5, cx + 15, cy + 15], start=0, end=180, fill=(255, 255, 255), width=2)
    elif animation_state == 3:  # Thinking: 显示问号
        draw.text([cx - 5, cy - 30], "?", fill=(255, 255, 255), size=20)
    elif animation_state == 4:  # Sad: 眼泪
        draw.ellipse([cx - 20, cy + 10, cx - 15, cy + 20], fill=(100, 200, 255))
    elif animation_state == 5:  # Surprised: 张大嘴
        draw.ellipse([cx - 8, cy + 5, cx + 8, cy + 15], fill=(50, 50, 50))
    elif animation_state == 6:  # Walking: 左右移动
        offset = ((frame % 8) - 4) * 5
        draw.ellipse([cx - 25 + offset, cy + 30, cx - 15 + offset, cy + 40], fill=(150, 150, 150))
        draw.ellipse([cx + 15 + offset, cy + 30, cx + 25 + offset, cy + 40], fill=(150, 150, 150))

def generate_config(config_path: str):
    """
    生成角色配置文件

    Args:
        config_path: 配置文件输出路径
    """

    config = """{
  "meta": {
    "name": "Fallback Bot",
    "author": "Auto-Generated",
    "version": "1.0",
    "description": "程序化生成的测试角色",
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
    },
    "happy": {
      "startFrame": 16,
      "endFrame": 23,
      "fps": 12,
      "loop": true,
      "priority": 5
    },
    "thinking": {
      "startFrame": 24,
      "endFrame": 31,
      "fps": 8,
      "loop": true,
      "priority": 5
    },
    "sad": {
      "startFrame": 32,
      "endFrame": 39,
      "fps": 10,
      "loop": true,
      "priority": 3
    },
    "surprised": {
      "startFrame": 40,
      "endFrame": 47,
      "fps": 15,
      "loop": false,
      "priority": 8
    },
    "walking": {
      "startFrame": 48,
      "endFrame": 55,
      "fps": 12,
      "loop": true,
      "priority": 5
    }
  },
  "processing": {
    "chromaKey": {
      "algorithm": "classic",
      "targetColor": { "r": 255, "g": 0, "b": 255 },
      "tolerance": 30
    }
  }
}"""

    with open(config_path, 'w', encoding='utf-8') as f:
        f.write(config)

def main():
    """主函数"""
    if len(sys.argv) > 1:
        output_path = sys.argv[1]
    else:
        output_path = "assets/characters/fallback/sprites.jpg"

    print("🤖 生成程序化精灵图...")
    generate_fallback_sprite(output_path)
    print("✅ 完成！")

if __name__ == "__main__":
    main()

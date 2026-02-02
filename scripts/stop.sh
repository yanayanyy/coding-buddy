#!/bin/bash

# CodingBuddy 服务停止脚本
# 确保所有相关进程都被完全清理

set -e

echo "🛑 正在停止 CodingBuddy 服务..."

# 1. 查找并杀死所有 Node.js 相关进程（包括 vite）
echo "  • 查找并停止 Node.js 进程..."
PIDS=$(lsof -ti:5173 2>/dev/null || true)
if [ -n "$PIDS" ]; then
    echo "    发现端口 5173 占用进程: $PIDS"
    echo "$PIDS" | xargs kill -9 2>/dev/null || true
    echo "    ✓ 已停止"
else
    echo "    ✓ 端口 5173 未被占用"
fi

# 2. 查找并杀死所有 Electron 相关进程
echo "  • 查找并停止 Electron 进程..."
ELECTRON_PIDS=$(pgrep -f "Electron.*coding-buddy" 2>/dev/null || true)
if [ -n "$ELECTRON_PIDS" ]; then
    echo "    发现 Electron 进程: $ELECTRON_PIDS"
    echo "$ELECTRON_PIDS" | xargs kill -9 2>/dev/null || true
    echo "    ✓ 已停止"
else
    echo "    ✓ 无 Electron 进程运行"
fi

# 3. 查找并杀死所有可能的 node 进程（关联到 vite）
echo "  • 查找并停止 vite/node 进程..."
VITE_PIDS=$(pgrep -f "vite.*coding-buddy" 2>/dev/null || true)
if [ -n "$VITE_PIDS" ]; then
    echo "    发现 vite 进程: $VITE_PIDS"
    echo "$VITE_PIDS" | xargs kill -9 2>/dev/null || true
    echo "    ✓ 已停止"
else
    echo "    ✓ 无 vite 进程运行"
fi

# 4. 等待进程完全退出
echo "  • 等待进程完全退出..."
sleep 2

# 5. 再次检查确认
echo "  • 最终检查..."
REMAINING=$(lsof -ti:5173 2>/dev/null || true)
if [ -n "$REMAINING" ]; then
    echo "    ⚠️  警告: 端口 5173 仍被占用，尝试强制清理..."
    lsof -ti:5173 | xargs kill -9 2>/dev/null || true
    sleep 1
fi

# 6. 确认清理完成
FINAL_CHECK=$(lsof -ti:5173 2>/dev/null || true)
if [ -z "$FINAL_CHECK" ]; then
    echo "    ✅ 所有服务已完全停止"
    echo "    ✅ 端口 5173 已释放"
else
    echo "    ❌ 错误: 端口 5173 仍被占用 (PID: $FINAL_CHECK)"
    exit 1
fi

echo ""
echo "✅ CodingBuddy 服务停止完成"

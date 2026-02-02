#!/bin/bash

# CodingBuddy 服务重启脚本
# 确保先停止旧服务，关闭已打开的应用，然后再启动新服务

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

echo "🔄 CodingBuddy 服务重启脚本"
echo "================================"
echo ""

# 0. 关闭已打开的 Electron 应用窗口
echo "步骤 0/3: 关闭已打开的应用窗口"
echo "----------------------------"
if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS: 使用 osascript 关闭 CodingBuddy 应用
    osascript -e 'tell application "System Events" to set runningApps to get name of every process' \
              -e 'repeat with appPath in runningApps' \
              -e 'if appPath contains "CodingBuddy" or appPath contains "coding-buddy" then' \
              -e 'do shell script "killall " & quoted form of appPath' \
              -e 'end if' \
              -e 'end repeat' 2>/dev/null || true

    # 额外确保 Electron 窗口关闭
    osascript -e 'tell application "System Events" to set windowList to get name of every window of every process' \
              -e 'repeat with proc in processes' \
              -e 'if name of proc contains "Electron" or name of proc contains "node" then' \
              -e 'try' \
              -e 'close every window of proc' \
              -e 'end try' \
              -e 'end if' \
              -e 'end repeat' 2>/dev/null || true

    echo "✓ 已尝试关闭所有 CodingBuddy 窗口"
else
    # Linux: 使用 wmctrl 或 xdotool
    if command -v wmctrl &> /dev/null; then
        wmctrl -c "CodingBuddy" 2>/dev/null || true
        echo "✓ 已尝试关闭 CodingBuddy 窗口"
    elif command -v xdotool &> /dev/null; then
        xdotool search --name "CodingBuddy" windowclose 2>/dev/null || true
        echo "✓ 已尝试关闭 CodingBuddy 窗口"
    else
        echo "⚠️  未找到窗口管理工具，跳过窗口关闭"
    fi
fi

echo ""

# 1. 停止现有服务
echo "步骤 1/3: 停止现有服务"
echo "----------------------------"
bash "$SCRIPT_DIR/stop.sh"

echo ""
echo "步骤 2/3: 启动新服务"
echo "----------------------------"

# 2. 切换到项目目录
cd "$PROJECT_DIR"

# 3. 启动开发服务器
echo "步骤 3/3: 等待服务初始化"
echo "----------------------------"
echo "🚀 启动 CodingBuddy 开发服务器..."
echo ""

# 启动并捕获进程 ID
npm run dev &
DEV_PID=$!

echo "✅ 服务已启动 (PID: $DEV_PID)"
echo ""
echo "📊 服务信息:"
echo "  • 开发服务器: http://localhost:5173/"
echo "  • 进程 ID: $DEV_PID"
echo ""
echo "💡 提示:"
echo "  • 按 Ctrl+C 停止服务"
echo "  • 或运行: ./scripts/stop.sh"
echo ""
echo "🔍 查看日志:"
echo "  • 尾部日志: tail -f ~/.pm2/logs/*-out.log"
echo "  • 或查看 Electron 控制台"
echo ""

# 等待服务启动
echo "等待服务初始化..."
sleep 3

# 检查服务是否成功启动
if ps -p $DEV_PID > /dev/null 2>&1; then
    echo "✅ 服务启动成功！"
    echo ""
    echo "如果 Electron 窗口没有自动打开，请检查:"
    echo "  1. 查看终端输出的错误信息"
    echo "  2. 打开开发者工具查看控制台"
    echo ""
else
    echo "❌ 服务启动失败！"
    echo "请检查上方的错误信息"
    exit 1
fi

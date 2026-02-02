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

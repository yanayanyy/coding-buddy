#!/bin/bash

# CodingBuddy Hook for Claude Code
# This script sends state events to CodingBuddy's HTTP server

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

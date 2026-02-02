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

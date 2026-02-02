import { PetState } from '../types/state.types';

export const HOOK_EVENT_MAPPING: Record<string, PetState | Record<string, PetState>> = {
  'PromptSend': PetState.THINKING,
  'ToolUseStart': {
    'Bash': PetState.RUNNING,
    'Read': PetState.CODING,
    'Write': PetState.CODING,
    'Edit': PetState.CODING,
    'default': PetState.RUNNING
  },
  'TaskComplete': PetState.DONE
};

export const TOOL_STATUS_MAPPING: Record<string, PetState> = {
  'success': PetState.DONE,
  'error': PetState.ERROR
};

export function mapHookEventToState(eventType: string, payload?: any): PetState | null {
  const mapping = HOOK_EVENT_MAPPING[eventType];

  if (!mapping) {
    return null;
  }

  if (typeof mapping === 'number') {
    return mapping;
  }

  // Handle tool-specific mappings
  if (payload && payload.tool) {
    return mapping[payload.tool] || mapping['default'] || PetState.RUNNING;
  }

  // Handle status mappings
  if (payload && payload.status) {
    return TOOL_STATUS_MAPPING[payload.status] || null;
  }

  return null;
}

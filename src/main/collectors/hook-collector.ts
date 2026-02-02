import { EventEmitter } from 'events';
import { HttpServer } from '../server/http-server';
import { HookEvent } from '../../shared/types/hook-event.types';
import { PetState } from '../../shared/types/state.types';
import { mapHookEventToState } from '../../shared/constants/hook-mappings';

export class HookCollector extends EventEmitter {
  private httpServer: HttpServer;
  private enabled: boolean = true;

  constructor(httpServer: HttpServer) {
    super();
    this.httpServer = httpServer;
    this.setupEventListeners();
  }

  private setupEventListeners(): void {
    this.httpServer.on('hook-event', (event: HookEvent) => {
      if (!this.enabled) {
        return;
      }

      this.handleHookEvent(event);
    });
  }

  private handleHookEvent(event: HookEvent): void {
    const state = mapHookEventToState(event.type, event.payload);

    if (state !== null) {
      console.log(`Hook event ${event.type} -> state ${state}`);
      this.emit('state-detected', state);
    }
  }

  enable(): void {
    this.enabled = true;
  }

  disable(): void {
    this.enabled = false;
  }

  isEnabled(): boolean {
    return this.enabled;
  }
}

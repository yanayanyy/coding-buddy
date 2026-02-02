import { EventEmitter } from 'events';
import { createServer, IncomingMessage, ServerResponse, Server } from 'http';
import { HookEvent } from '../../shared/types/hook-event.types';

export class HttpServer extends EventEmitter {
  private server: Server;
  private port: number;

  constructor(port: number = 3737) {
    super();
    this.port = port;
    this.server = createServer((req, res) => this.handleRequest(req, res));

    this.server.listen(this.port, () => {
      console.log(`HTTP server listening on port ${this.port}`);
    });

    this.server.on('error', (error: Error) => {
      console.error('HTTP server error:', error);
    });
  }

  private async handleRequest(req: IncomingMessage, res: ServerResponse): Promise<void> {
    // Set CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
      res.writeHead(200);
      res.end();
      return;
    }

    if (req.method !== 'POST') {
      res.writeHead(405, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Method not allowed' }));
      return;
    }

    if (req.url === '/event') {
      try {
        const body = await this.parseRequestBody(req);
        const event: HookEvent = JSON.parse(body);

        console.log('Received hook event:', event.type);
        this.emit('hook-event', event);

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true }));
      } catch (error) {
        console.error('Failed to parse hook event:', error);
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON' }));
      }
    } else {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Not found' }));
    }
  }

  private parseRequestBody(req: IncomingMessage): Promise<string> {
    return new Promise((resolve, reject) => {
      let body = '';
      req.on('data', (chunk) => {
        body += chunk.toString();
      });
      req.on('end', () => {
        resolve(body);
      });
      req.on('error', (error) => {
        reject(error);
      });
    });
  }

  close(): void {
    this.server.close();
  }
}

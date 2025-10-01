/**
 * Test setup and global mocks for NetSentinel
 */

import { vi } from 'vitest';

// Mock Cloudflare Workers API
global.crypto = {
  randomUUID: () => 'test-uuid-' + Math.random().toString(36).substring(7),
  subtle: {} as SubtleCrypto
} as Crypto;

global.Response = class MockResponse {
  constructor(public body?: any, public init?: ResponseInit) {}

  static json(object: any, init?: ResponseInit) {
    return new MockResponse(JSON.stringify(object), {
      ...init,
      headers: { 'content-type': 'application/json', ...init?.headers }
    });
  }

  json() {
    return Promise.resolve(JSON.parse(this.body));
  }
} as any;

global.Request = class MockRequest {
  constructor(public url: string, public init?: RequestInit) {}

  json() {
    return Promise.resolve(JSON.parse(this.init?.body as string || '{}'));
  }

  headers = new Map([
    ['upgrade', 'websocket'],
    ['user-id', 'test-user']
  ]) as any;
} as any;

// Mock WebSocket
global.WebSocket = class MockWebSocket {
  readyState = 1; // OPEN

  send = vi.fn();
  close = vi.fn();
  addEventListener = vi.fn();
  removeEventListener = vi.fn();
} as any;

global.WebSocketPair = class MockWebSocketPair {
  constructor() {
    return {
      0: new global.WebSocket(),
      1: new global.WebSocket()
    };
  }
} as any;

// Mock Cloudflare AI
export const mockAI = {
  run: vi.fn().mockImplementation((model: string, options: any) => {
    if (model.includes('bge-base')) {
      return Promise.resolve({
        data: [[0.1, 0.2, 0.3, /* ... 768 dimensions */ ]]
      });
    }

    if (model.includes('llama')) {
      return Promise.resolve({
        response: JSON.stringify({
          intent: 'lookup',
          entities: { ips: ['192.168.1.100'] },
          originalQuery: options.messages?.[0]?.content || 'test query'
        })
      });
    }

    return Promise.resolve({ response: 'Mock AI response' });
  })
};

// Mock Vectorize
export const mockVectorize = {
  query: vi.fn().mockResolvedValue({
    matches: [
      {
        id: 'threat-1',
        score: 0.95,
        metadata: {
          indicator: '192.168.1.100',
          type: 'ip',
          reputation: 25,
          sources: ['test-intel'],
          lastSeen: Date.now()
        }
      }
    ]
  }),
  upsert: vi.fn().mockResolvedValue({ mutationId: 'test-mutation' })
};

// Mock KV
export const mockKV = {
  get: vi.fn().mockResolvedValue(null),
  put: vi.fn().mockResolvedValue(undefined),
  delete: vi.fn().mockResolvedValue(undefined),
  list: vi.fn().mockResolvedValue({ keys: [] })
};

// Mock Durable Object State
export const mockDurableObjectState = {
  id: { toString: () => 'test-do-id' },
  storage: {
    get: vi.fn().mockResolvedValue(undefined),
    put: vi.fn().mockResolvedValue(undefined),
    delete: vi.fn().mockResolvedValue(undefined),
    list: vi.fn().mockResolvedValue(new Map())
  },
  setWebSocketAutoResponse: vi.fn(),
  acceptWebSocket: vi.fn(),
  getWebSockets: vi.fn().mockReturnValue([])
};

// Default test environment
export const testEnv = {
  AI: mockAI,
  VECTORIZE: mockVectorize,
  SESSIONS: mockKV,
  SECURITY_AGENT: {
    idFromName: vi.fn().mockReturnValue('test-agent-id'),
    get: vi.fn().mockReturnValue({
      fetch: vi.fn().mockResolvedValue(new Response('OK'))
    })
  }
};
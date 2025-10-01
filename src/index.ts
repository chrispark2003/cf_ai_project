/**
 * NetSentinel - AI Security Analyst
 * Main Worker entry point
 */

import { SecurityAgent } from './agent/SecurityAgent';

export interface Env {
  SECURITY_AGENT: DurableObjectNamespace;
  AI: Ai;
  VECTORIZE: VectorizeIndex;
  SESSIONS: KVNamespace;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // Handle WebSocket upgrades for real-time communication
    if (request.headers.get('Upgrade') === 'websocket') {
      return handleWebSocket(request, env);
    }

    // API routes
    if (url.pathname.startsWith('/api/')) {
      return handleAPI(request, env, ctx);
    }

    // Serve static frontend (in production, this would be handled by Pages)
    return new Response('NetSentinel Security Dashboard', {
      headers: { 'Content-Type': 'text/html' }
    });
  }
};

async function handleWebSocket(request: Request, env: Env): Promise<Response> {
  const upgradeHeader = request.headers.get('Upgrade');
  if (upgradeHeader !== 'websocket') {
    return new Response('Expected Upgrade: websocket', { status: 426 });
  }

  // Create or get existing Security Agent instance
  const id = env.SECURITY_AGENT.idFromName('default-agent');
  const agent = env.SECURITY_AGENT.get(id);

  return agent.fetch(request);
}

async function handleAPI(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const url = new URL(request.url);

  if (url.pathname === '/api/health') {
    return Response.json({ status: 'healthy', timestamp: Date.now() });
  }

  if (url.pathname === '/api/threats') {
    // TODO: Implement threat data endpoint
    return Response.json({ threats: [] });
  }

  if (url.pathname === '/api/setup/seed-vectorize') {
    // Seed threat intelligence data into Vectorize
    // This endpoint should be called once during initial setup
    const { seedVectorize } = await import('./data/SeedThreatIntelligence');

    try {
      const result = await seedVectorize(env.AI, env.VECTORIZE);
      return Response.json({
        success: result.success,
        message: `Seeded ${result.indexed} threat intelligence entries`,
        indexed: result.indexed,
        errors: result.errors
      });
    } catch (error) {
      return Response.json({
        success: false,
        error: String(error)
      }, { status: 500 });
    }
  }

  return new Response('Not Found', { status: 404 });
}

// Export the SecurityAgent class for Durable Objects
export { SecurityAgent };
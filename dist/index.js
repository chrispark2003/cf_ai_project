import { SecurityAgent } from './agent/SecurityAgent';
export default {
    async fetch(request, env, ctx) {
        const url = new URL(request.url);
        if (request.headers.get('Upgrade') === 'websocket') {
            return handleWebSocket(request, env);
        }
        if (url.pathname.startsWith('/api/')) {
            return handleAPI(request, env, ctx);
        }
        return new Response('NetSentinel Security Dashboard', {
            headers: { 'Content-Type': 'text/html' }
        });
    }
};
async function handleWebSocket(request, env) {
    const upgradeHeader = request.headers.get('Upgrade');
    if (upgradeHeader !== 'websocket') {
        return new Response('Expected Upgrade: websocket', { status: 426 });
    }
    const id = env.SECURITY_AGENT.idFromName('default-agent');
    const agent = env.SECURITY_AGENT.get(id);
    return agent.fetch(request);
}
async function handleAPI(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/api/health') {
        return Response.json({ status: 'healthy', timestamp: Date.now() });
    }
    if (url.pathname === '/api/threats') {
        return Response.json({ threats: [] });
    }
    if (url.pathname === '/api/setup/seed-vectorize') {
        const { seedVectorize } = await import('./data/SeedThreatIntelligence');
        try {
            const result = await seedVectorize(env.AI, env.VECTORIZE);
            return Response.json({
                success: result.success,
                message: `Seeded ${result.indexed} threat intelligence entries`,
                indexed: result.indexed,
                errors: result.errors
            });
        }
        catch (error) {
            return Response.json({
                success: false,
                error: String(error)
            }, { status: 500 });
        }
    }
    return new Response('Not Found', { status: 404 });
}
export { SecurityAgent };
//# sourceMappingURL=index.js.map
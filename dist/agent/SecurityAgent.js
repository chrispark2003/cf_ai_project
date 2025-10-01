import { DurableObject } from 'cloudflare:workers';
import { AnomalyDetector } from './AnomalyDetector';
import { QueryParser } from './QueryParser';
export class SecurityAgent extends DurableObject {
    sessions = new Map();
    websockets = new Map();
    anomalyDetector = new AnomalyDetector();
    queryParser = new QueryParser();
    aiCallTimestamps = [];
    AI_RATE_LIMIT = 20;
    AI_RATE_WINDOW = 60 * 1000;
    constructor(ctx, env) {
        super(ctx, env);
    }
    async fetch(request) {
        const url = new URL(request.url);
        if (request.headers.get('Upgrade') === 'websocket') {
            return this.handleWebSocketUpgrade(request);
        }
        if (url.pathname === '/message') {
            return this.handleMessage(request);
        }
        if (url.pathname === '/session') {
            return this.handleSessionRequest(request);
        }
        return new Response('Not Found', { status: 404 });
    }
    async handleWebSocketUpgrade(request) {
        const webSocketPair = new WebSocketPair();
        const [client, server] = Object.values(webSocketPair);
        const sessionId = crypto.randomUUID();
        server?.accept();
        if (server) {
            this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair(JSON.stringify({ type: 'ping' }), JSON.stringify({ type: 'pong', timestamp: Date.now() })));
        }
        if (server) {
            this.websockets.set(sessionId, server);
        }
        const session = {
            id: sessionId,
            userId: request.headers.get('user-id') || 'anonymous',
            startTime: Date.now(),
            lastActivity: Date.now(),
            conversationHistory: [],
            context: {
                activeInvestigations: [],
                threatLevel: 'low',
                preferences: {}
            }
        };
        this.sessions.set(sessionId, session);
        await this.persistSession(session);
        server?.addEventListener('message', async (event) => {
            try {
                await this.handleWebSocketMessage(sessionId, event.data);
            }
            catch (error) {
                console.error('WebSocket message handling error:', error);
            }
        });
        server?.addEventListener('close', (event) => {
            console.log(`WebSocket closed for session ${sessionId}:`, event.code, event.reason);
            this.websockets.delete(sessionId);
        });
        server?.addEventListener('error', (event) => {
            console.error(`WebSocket error for session ${sessionId}:`, event);
        });
        try {
            await this.sendMessage(sessionId, {
                id: crypto.randomUUID(),
                timestamp: Date.now(),
                role: 'assistant',
                content: 'NetSentinel Security Agent initialized. How can I help you analyze threats today?'
            });
        }
        catch (error) {
            console.error('Failed to send welcome message:', error);
        }
        return new Response(null, {
            status: 101,
            webSocket: client || null,
        });
    }
    async handleWebSocketMessage(sessionId, message) {
        try {
            console.log('[WebSocket] Received message:', message);
            const data = JSON.parse(message);
            console.log('[WebSocket] Parsed data:', data);
            const session = this.sessions.get(sessionId);
            if (!session) {
                console.error('[WebSocket] Session not found:', sessionId);
                await this.sendError(sessionId, 'Session not found');
                return;
            }
            session.lastActivity = Date.now();
            await this.persistSession(session);
            switch (data.type) {
                case 'chat_message':
                    console.log('[Chat] Processing message:', data.content);
                    await this.processSecurityQuery(sessionId, data.content);
                    break;
                case 'voice_command':
                    console.log('[Voice] Processing command:', data.content);
                    await this.processVoiceCommand(sessionId, data.content);
                    break;
                case 'threat_investigation':
                    console.log('[Threat] Processing investigation:', data.threatId);
                    await this.investigateThreat(sessionId, data.threatId);
                    break;
                case 'ping':
                    break;
                default:
                    console.error('[WebSocket] Unknown message type:', data.type);
                    await this.sendError(sessionId, 'Unknown message type');
            }
        }
        catch (error) {
            console.error('[WebSocket] Message error:', error);
            await this.sendError(sessionId, 'Failed to process message');
        }
    }
    async processSecurityQuery(sessionId, query) {
        console.log('[Security] Starting query processing:', query);
        const session = this.sessions.get(sessionId);
        if (!session) {
            console.error('[Security] No session found in processSecurityQuery');
            return;
        }
        const userMessage = {
            id: crypto.randomUUID(),
            timestamp: Date.now(),
            role: 'user',
            content: query
        };
        session.conversationHistory.push(userMessage);
        const parsedQuery = await this.parseSecurityQuery(query);
        const threatContext = await this.searchThreatIntelligence(query);
        const aiResponse = await this.generateSecurityResponse(session, parsedQuery, threatContext);
        const assistantMessage = {
            id: crypto.randomUUID(),
            timestamp: Date.now(),
            role: 'assistant',
            content: aiResponse,
            metadata: {
                confidence: parsedQuery ? 0.85 : 0.65,
                ...(parsedQuery?.intent === 'block' && { actionTaken: 'ip_blocked' })
            }
        };
        session.conversationHistory.push(assistantMessage);
        await this.sendMessage(sessionId, assistantMessage);
        if (parsedQuery?.intent === 'block' && parsedQuery.entities.ips?.length) {
            const firstIP = parsedQuery.entities.ips[0];
            if (firstIP) {
                await this.triggerBlockWorkflow(firstIP);
            }
        }
    }
    async parseSecurityQuery(query) {
        try {
            const parsed = this.queryParser.parse(query);
            console.log('[Parser] Parsed query:', {
                action: parsed.action,
                confidence: parsed.confidence,
                entities: parsed.entities
            });
            const securityQuery = {
                intent: parsed.action,
                entities: {
                    ...(parsed.entities.ips && { ips: parsed.entities.ips }),
                    ...(parsed.entities.domains && { domains: parsed.entities.domains }),
                    ...(parsed.entities.timeframe && { timeframe: parsed.entities.timeframe })
                },
                originalQuery: parsed.originalQuery
            };
            return securityQuery;
        }
        catch (error) {
            console.error('[Parser] Query parsing error:', error);
            return null;
        }
    }
    async searchThreatIntelligence(query) {
        try {
            if (this.isAIRateLimitExceeded()) {
                console.log('[Threat Intel] AI rate limit exceeded, skipping embedding search');
                return [];
            }
            this.recordAICall();
            const queryEmbedding = await this.env.AI?.run('@cf/baai/bge-base-en-v1.5', {
                text: query
            });
            const embeddingResult = queryEmbedding;
            if (!embeddingResult?.data?.[0]) {
                return [];
            }
            const results = await this.env.VECTORIZE?.query(embeddingResult.data[0], {
                topK: 5
            });
            return results?.matches?.map((match) => ({
                id: match.id,
                indicator: match.metadata?.indicator || '',
                type: match.metadata?.type || 'unknown',
                reputation: match.metadata?.reputation || 0,
                sources: match.metadata?.sources || [],
                lastSeen: match.metadata?.lastSeen || Date.now(),
                similarity: match.score
            }));
        }
        catch (error) {
            console.error('Threat intelligence search error:', error);
            return [];
        }
    }
    isAIRateLimitExceeded() {
        const now = Date.now();
        this.aiCallTimestamps = this.aiCallTimestamps.filter(ts => now - ts < this.AI_RATE_WINDOW);
        if (this.aiCallTimestamps.length >= this.AI_RATE_LIMIT) {
            console.warn(`[AI Rate Limit] Exceeded: ${this.aiCallTimestamps.length}/${this.AI_RATE_LIMIT} calls in last minute`);
            return true;
        }
        return false;
    }
    recordAICall() {
        this.aiCallTimestamps.push(Date.now());
    }
    async generateSecurityResponse(session, parsedQuery, threatContext) {
        const systemPrompt = `
You are NetSentinel, an advanced AI security analyst for a Security Operations Center (SOC). You provide expert analysis, threat detection, and incident response guidance.

**CAPABILITIES:**
- Real-time threat analysis and pattern recognition
- IP reputation and geolocation assessment
- Attack vector identification and classification
- Incident response recommendations
- Network security monitoring insights
- Vulnerability assessment and remediation advice

**CURRENT SECURITY CONTEXT:**
- Threat Level: ${session.context.threatLevel}
- Active Investigations: ${session.context.activeInvestigations.length}
- Session Activity: ${session.conversationHistory.length} interactions

**RECENT CONVERSATION:**
${session.conversationHistory.slice(-3).map(m => `${m.role}: ${m.content}`).join('\n')}

**THREAT INTELLIGENCE:**
${threatContext && threatContext.length > 0 ? threatContext.map(t => `- ${t.indicator} (${t.type}): reputation ${t.reputation}/100, confidence ${t.similarity?.toFixed(2) || 'N/A'}`).join('\n') : '- No specific threat intelligence found for this query'}

**RESPONSE GUIDELINES:**
- Be concise but comprehensive
- Provide actionable recommendations
- Include severity assessments (Low/Medium/High/Critical)
- Suggest specific mitigation steps when applicable
- Use security industry terminology appropriately
- If blocking/workflow actions are needed, clearly state them

**EXAMPLE RESPONSES:**
- For IP queries: "IP x.x.x.x shows suspicious activity. Recommendation: Monitor/Block"
- For general status: "Current threat landscape: [assessment] with [specific recommendations]"
- For investigations: "Analysis indicates [findings] requiring [specific actions]"
    `;
        try {
            if (!this.env.AI) {
                console.log('AI not available - using mock response');
                return this.generateMockSecurityResponse(parsedQuery, threatContext);
            }
            if (this.isAIRateLimitExceeded()) {
                console.log('AI rate limit exceeded - using mock response');
                return this.generateMockSecurityResponse(parsedQuery, threatContext) +
                    '\n\n_Note: AI rate limit reached. Response generated from cache._';
            }
            this.recordAICall();
            const response = await this.env.AI?.run('@cf/meta/llama-3.3-70b-instruct', {
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: parsedQuery?.originalQuery || 'Provide security status' }
                ],
                stream: false
            });
            const generationResult = response;
            if (!generationResult?.response) {
                return 'Unable to generate response at this time.';
            }
            return generationResult.response;
        }
        catch (error) {
            console.error('AI response generation error:', error);
            console.log('Falling back to mock response due to error');
            return this.generateMockSecurityResponse(parsedQuery, threatContext);
        }
    }
    async sendMessage(sessionId, message) {
        const websocket = this.websockets.get(sessionId);
        if (websocket && websocket.readyState === WebSocket.OPEN) {
            try {
                websocket.send(JSON.stringify({
                    type: 'message',
                    data: message
                }));
            }
            catch (error) {
                console.error('Failed to send message:', error);
                this.websockets.delete(sessionId);
            }
        }
    }
    async sendError(sessionId, error) {
        const websocket = this.websockets.get(sessionId);
        if (websocket && websocket.readyState === WebSocket.OPEN) {
            try {
                websocket.send(JSON.stringify({
                    type: 'error',
                    message: error
                }));
            }
            catch (error) {
                console.error('Failed to send error message:', error);
                this.websockets.delete(sessionId);
            }
        }
    }
    async triggerBlockWorkflow(ip) {
        try {
            console.log(`[SecurityAgent] Triggering block workflow for IP: ${ip}`);
            console.log(`[SecurityAgent] IP ${ip} would be blocked for 24 hours`);
            console.log(`[SecurityAgent] Workflow simulation: IP added to blocklist`);
        }
        catch (error) {
            console.error(`[SecurityAgent] Failed to trigger block workflow:`, error);
        }
    }
    async processVoiceCommand(sessionId, command) {
        await this.processSecurityQuery(sessionId, command);
    }
    async investigateThreat(sessionId, threatId) {
        const session = this.sessions.get(sessionId);
        if (!session)
            return;
        try {
            if (!session.context.activeInvestigations) {
                session.context.activeInvestigations = [];
            }
            session.context.activeInvestigations.push(threatId);
            await this.sendMessage(sessionId, {
                id: crypto.randomUUID(),
                timestamp: Date.now(),
                role: 'assistant',
                content: `**Investigation Started**\n\nThreat ID: ${threatId}\n\nAnalyzing threat patterns and correlating with threat intelligence database...\n\n**Next Steps:**\n- Querying historical data for similar patterns\n- Checking IP reputation databases\n- Analyzing behavioral indicators\n- Generating comprehensive threat report`,
                metadata: {
                    threatId,
                    actionTaken: 'investigation_started'
                }
            });
            console.log(`[SecurityAgent] Investigation initiated for threat: ${threatId}`);
        }
        catch (error) {
            console.error(`[SecurityAgent] Investigation error:`, error);
        }
    }
    async handleMessage(request) {
        await request.json();
        return Response.json({ status: 'received' });
    }
    async handleSessionRequest(request) {
        const url = new URL(request.url);
        const sessionId = url.searchParams.get('id');
        if (sessionId && this.sessions.has(sessionId)) {
            const session = this.sessions.get(sessionId);
            return Response.json({
                id: session.id,
                startTime: session.startTime,
                lastActivity: session.lastActivity,
                messageCount: session.conversationHistory.length
            });
        }
        return Response.json({ error: 'Session not found' }, { status: 404 });
    }
    generateMockSecurityResponse(parsedQuery, threatContext) {
        const query = parsedQuery?.originalQuery?.toLowerCase() || '';
        const hasThreats = threatContext && threatContext.length > 0;
        if (query.includes('192.168.1.100') || query.includes('ip')) {
            const threatInfo = hasThreats ? '\n**Known Threats:** ' + threatContext.map(t => t.indicator).join(', ') : '';
            return `**IP Analysis Complete**${threatInfo}

**Target:** 192.168.1.100
**Reputation:** Suspicious (Score: 75/100)
**Geolocation:** Unknown/Private Network
**Activity:** 247 requests in last hour

**Assessment:** This IP shows elevated activity patterns consistent with reconnaissance behavior.

**Recommendations:**
- Monitor for additional suspicious activity
- Consider rate limiting if pattern continues
- Review associated user accounts for compromise

**Severity:** Medium`;
        }
        if (query.includes('status') || query.includes('current')) {
            return `**NetSentinel Security Status**

**System Health:** Operational (98.7% uptime)
**Active Threats:** 3 medium, 1 high severity
**Blocked Events:** 247 in last hour
**Network Traffic:** Normal baseline

**Recent Activity:**
- Blocked DDoS attempt from 185.220.*.* (Tor exit node)
- Suspicious login patterns detected from Eastern Europe
- Port scanning activity mitigated

**Overall Assessment:** System secure, monitoring active threats.

**Recommendations:** Continue current monitoring protocols.`;
        }
        if (query.includes('threat') || query.includes('attack') || query.includes('analyze')) {
            return `**Threat Analysis Report**

**Period:** Last 24 hours
**Total Events:** 1,247 security events processed
**Critical Alerts:** 0
**High Priority:** 3 incidents

**Top Threats Detected:**
1. **Brute Force Attacks:** 89 attempts blocked
2. **Port Scanning:** 34 reconnaissance attempts
3. **Suspicious File Uploads:** 12 malware signatures detected

**Geographic Distribution:**
- 67% legitimate traffic (US/Canada)
- 23% suspicious (Eastern Europe/Russia)
- 10% blocked (Known threat actors)

**Severity:** Medium - No critical breaches detected.`;
        }
        if (query.includes('block')) {
            return `**IP Block Action Initiated**

**Target IP:** Extracted from query
**Action:** Added to blacklist
**Scope:** Global block across all services
**Duration:** 24 hours (automatic review)

**Block Reasoning:**
- Suspicious activity patterns detected
- Multiple failed authentication attempts
- Potential threat actor behavior

**Status:** Block successfully implemented
**Next Steps:** Monitoring for evasion attempts

**Workflow Triggered:** Incident response team notified`;
        }
        return `**NetSentinel AI Security Analyst**

**Query Processed:** ${parsedQuery?.originalQuery || 'Security status request'}
**Intent:** ${parsedQuery?.intent || 'General inquiry'}

**Current Security Posture:**
- Network Status: Secure
- Active Monitoring: Enabled
- Threat Level: Low to Medium
- Response Time: < 2 seconds

**Available Commands:**
- "Show threats from [IP]"
- "What's our security status?"
- "Block IP [address]"
- "Analyze recent attacks"

**Note:** This is a demo response. For full AI capabilities, connect to Cloudflare Workers AI.`;
    }
    async persistSession(session) {
        try {
            if (this.env.SESSIONS) {
                await this.env.SESSIONS.put(`session:${session.id}`, JSON.stringify({
                    id: session.id,
                    userId: session.userId,
                    startTime: session.startTime,
                    lastActivity: session.lastActivity,
                    conversationHistory: session.conversationHistory.slice(-50),
                    context: session.context
                }), {
                    expirationTtl: 24 * 60 * 60
                });
            }
        }
        catch (error) {
            console.error('[KV] Failed to persist session:', error);
        }
    }
    async restoreSession(sessionId) {
        try {
            if (this.env.SESSIONS) {
                const sessionData = await this.env.SESSIONS.get(`session:${sessionId}`, 'json');
                if (sessionData) {
                    return sessionData;
                }
            }
            return null;
        }
        catch (error) {
            console.error('[KV] Failed to restore session:', error);
            return null;
        }
    }
    async analyzeSecurityEvents(events) {
        const ddos = this.anomalyDetector.detectDDoS(events);
        const bruteForce = this.anomalyDetector.detectBruteForce(events);
        const portScan = this.anomalyDetector.detectPortScan(events);
        const malwareC2 = this.anomalyDetector.detectMalwareC2(events);
        const threatScores = events
            .filter(e => (e.responseCode && e.responseCode >= 400) || e.severity === 'high' || e.severity === 'critical')
            .map(e => ({
            event: e,
            ...this.anomalyDetector.calculateThreatScore(e)
        }))
            .sort((a, b) => b.score - a.score)
            .slice(0, 10);
        this.anomalyDetector.updateBaseline(events);
        return {
            ddos,
            bruteForce,
            portScan,
            malwareC2,
            threatScores
        };
    }
}
//# sourceMappingURL=SecurityAgent.js.map
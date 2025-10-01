import { DurableObject } from 'cloudflare:workers';
import { SecurityEvent } from '../types';
interface Env {
    AI: Ai;
    VECTORIZE: VectorizeIndex;
    SESSIONS: KVNamespace;
}
export declare class SecurityAgent extends DurableObject<Env> {
    private sessions;
    private websockets;
    private anomalyDetector;
    private queryParser;
    private aiCallTimestamps;
    private readonly AI_RATE_LIMIT;
    private readonly AI_RATE_WINDOW;
    constructor(ctx: DurableObjectState, env: Env);
    fetch(request: Request): Promise<Response>;
    private handleWebSocketUpgrade;
    private handleWebSocketMessage;
    private processSecurityQuery;
    private parseSecurityQuery;
    private searchThreatIntelligence;
    private isAIRateLimitExceeded;
    private recordAICall;
    private generateSecurityResponse;
    private sendMessage;
    private sendError;
    private triggerBlockWorkflow;
    private processVoiceCommand;
    private investigateThreat;
    private handleMessage;
    private handleSessionRequest;
    private generateMockSecurityResponse;
    private persistSession;
    private restoreSession;
    analyzeSecurityEvents(events: SecurityEvent[]): Promise<{
        ddos: any;
        bruteForce: any;
        portScan: any;
        malwareC2: any;
        threatScores: any[];
    }>;
}
export {};
//# sourceMappingURL=SecurityAgent.d.ts.map
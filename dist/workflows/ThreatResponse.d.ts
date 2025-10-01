import { WorkflowEntrypoint, WorkflowStep, WorkflowEvent } from 'cloudflare:workers';
export interface ThreatEvent {
    ip: string;
    severity: number;
    threatType: string;
    description: string;
    timestamp: number;
    evidence: {
        requestCount: number;
        attackPattern: string;
        confidence: number;
    };
}
export interface BlockIPParams {
    ip: string;
    reason: string;
    duration: number;
    severity: number;
}
export interface NotifySOCParams {
    threat: ThreatEvent;
    escalate: boolean;
    priority: 'low' | 'medium' | 'high' | 'critical';
}
export declare class BlockIPWorkflow extends WorkflowEntrypoint<Env, BlockIPParams> {
    run(event: WorkflowEvent<BlockIPParams>, step: WorkflowStep): Promise<{
        success: boolean;
        reason: string;
        blockResult?: never;
        message?: never;
    } | {
        success: boolean;
        blockResult: {
            ip: string;
            blockedAt: number;
            expiresAt: number;
            reason: string;
            severity: number;
        };
        message: string;
        reason?: never;
    }>;
}
export declare class NotifySOCWorkflow extends WorkflowEntrypoint<Env, NotifySOCParams> {
    run(event: WorkflowEvent<NotifySOCParams>, step: WorkflowStep): Promise<{
        success: boolean;
        ticket: {
            id: string;
            threat: ThreatEvent;
            priority: "low" | "medium" | "high" | "critical";
            status: string;
            createdAt: number;
            assignee: string;
        };
        escalated: boolean;
        priority: "low" | "medium" | "high" | "critical";
        message: string;
    }>;
}
export declare class ThreatResponseWorkflow extends WorkflowEntrypoint<Env, ThreatEvent> {
    run(event: WorkflowEvent<ThreatEvent>, step: WorkflowStep): Promise<{
        success: boolean;
        threat: Readonly<ThreatEvent>;
        analysis: {
            priority: string;
            shouldBlock: boolean;
            shouldEscalate: boolean;
            confidence: number;
        };
        blocked: boolean;
        escalated: boolean;
        message: string;
    }>;
}
interface Env {
    WORKFLOWS: Fetcher;
    KV_BLOCKLIST: KVNamespace;
    KV_THREAT_INTEL: KVNamespace;
}
export {};
//# sourceMappingURL=ThreatResponse.d.ts.map
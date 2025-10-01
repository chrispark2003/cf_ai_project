export interface SecurityEvent {
    id: string;
    timestamp: number;
    sourceIP: string;
    destinationIP?: string;
    destinationPort?: number;
    protocol: 'HTTP' | 'HTTPS' | 'TCP' | 'UDP';
    requestCount: number;
    threatScore: number;
    severity: 'low' | 'medium' | 'high' | 'critical';
    description: string;
    blocked: boolean;
    endpoint?: string;
    responseCode?: number;
    country?: string;
}
export interface ThreatPattern {
    id: string;
    name: string;
    description: string;
    indicators: string[];
    severity: number;
    category: 'ddos' | 'bruteforce' | 'malware' | 'scanning' | 'anomaly';
}
export interface SecuritySession {
    id: string;
    userId: string;
    startTime: number;
    lastActivity: number;
    conversationHistory: ChatMessage[];
    context: Record<string, any>;
}
export interface ChatMessage {
    id: string;
    timestamp: number;
    role: 'user' | 'assistant' | 'system';
    content: string;
    metadata?: {
        threatId?: string;
        actionTaken?: string;
        confidence?: number;
    };
}
export interface SecurityQuery {
    intent: 'lookup' | 'status' | 'investigate' | 'block' | 'analyze' | 'show' | 'search';
    entities: {
        ips?: string[];
        domains?: string[];
        timeframe?: {
            start: number;
            end: number;
        };
    };
    originalQuery: string;
}
export interface ThreatIntel {
    id: string;
    indicator: string;
    type: 'ip' | 'domain' | 'hash' | 'pattern';
    reputation: number;
    sources: string[];
    lastSeen: number;
    similarity?: number;
}
export interface WorkflowEvent {
    type: 'threat_detected' | 'ip_blocked' | 'incident_escalated';
    data: any;
    timestamp: number;
    severity: number;
}
//# sourceMappingURL=types.d.ts.map
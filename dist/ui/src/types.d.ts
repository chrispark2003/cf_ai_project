export interface SecurityEvent {
    id: string;
    timestamp: number;
    sourceIP: string;
    destinationIP?: string;
    protocol: 'HTTP' | 'HTTPS' | 'TCP' | 'UDP';
    requestCount: number;
    threatScore: number;
    severity: 'low' | 'medium' | 'high' | 'critical';
    description: string;
    blocked: boolean;
    metadata?: {
        country?: string;
        asn?: string;
        userAgent?: string;
        endpoint?: string;
    };
}
export interface ThreatMetrics {
    totalEvents: number;
    blockedThreats: number;
    criticalAlerts: number;
    systemHealth: number;
    eventsPerSecond: number;
    lastUpdate: number;
}
export interface SystemHealth {
    status: 'operational' | 'degraded' | 'outage';
    uptime: number;
    activeConnections: number;
    lastHeartbeat: number;
    services: {
        securityAgent: 'healthy' | 'degraded' | 'down';
        threatIntelligence: 'healthy' | 'degraded' | 'down';
        aiProcessing: 'healthy' | 'degraded' | 'down';
        dataIngestion: 'healthy' | 'degraded' | 'down';
    };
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
export interface ThreatIntelligence {
    id: string;
    indicator: string;
    type: 'ip' | 'domain' | 'hash' | 'pattern';
    reputation: number;
    sources: string[];
    lastSeen: number;
    description?: string;
}
export interface WebSocketMessage {
    type: 'security_events' | 'metrics_update' | 'threat_alert' | 'chat_response' | 'system_status';
    data: any;
    timestamp: number;
}
export interface ConnectionStatus {
    connected: boolean;
    lastConnected?: number;
    reconnectAttempts: number;
    latency?: number;
}
export interface VoiceConfig {
    enabled: boolean;
    language: string;
    continuous: boolean;
    interimResults: boolean;
}
export interface DashboardWidget {
    id: string;
    title: string;
    type: 'metric' | 'chart' | 'list' | 'map';
    size: 'small' | 'medium' | 'large';
    position: {
        x: number;
        y: number;
    };
    config: any;
}
//# sourceMappingURL=types.d.ts.map
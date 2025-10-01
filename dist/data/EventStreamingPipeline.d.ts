import { SecurityEvent } from '../types';
import { TrafficConfig } from './TrafficSimulator';
export interface StreamingConfig {
    batchSize: number;
    flushInterval: number;
    maxRetries: number;
    backpressureThreshold: number;
    compressionEnabled: boolean;
    encryptionEnabled: boolean;
}
export interface EventProcessor {
    process(events: SecurityEvent[]): Promise<SecurityEvent[]>;
}
export interface EventSink {
    write(events: SecurityEvent[]): Promise<void>;
    flush(): Promise<void>;
}
export declare class EventStreamingPipeline {
    private simulator;
    private processors;
    private sinks;
    private config;
    private buffer;
    private isRunning;
    private metrics;
    constructor(trafficConfig: TrafficConfig, streamingConfig: StreamingConfig);
    addProcessor(processor: EventProcessor): void;
    addSink(sink: EventSink): void;
    start(): Promise<void>;
    stop(): Promise<void>;
    private processEvent;
    private flush;
    private startFlushTimer;
    private retryOperation;
    getMetrics(): StreamingMetrics;
}
declare class StreamingMetrics {
    private eventsProcessed;
    private eventsFlushed;
    private errors;
    private startTime;
    incrementEventsProcessed(): void;
    incrementEventsFlushed(count: number): void;
    incrementErrors(): void;
    getEventsPerSecond(): number;
    getMetrics(): {
        eventsProcessed: number;
        eventsFlushed: number;
        errors: number;
        eventsPerSecond: number;
        uptime: number;
    };
}
export declare class ThreatEnrichmentProcessor implements EventProcessor {
    process(events: SecurityEvent[]): Promise<SecurityEvent[]>;
    private lookupGeoLocation;
    private lookupReputation;
    private lookupASN;
}
export declare class EventFilterProcessor implements EventProcessor {
    private minThreatScore;
    private allowedSeverities;
    constructor(minThreatScore?: number, allowedSeverities?: string[]);
    process(events: SecurityEvent[]): Promise<SecurityEvent[]>;
}
export declare class EventDeduplicationProcessor implements EventProcessor {
    private recentEvents;
    private ttl;
    process(events: SecurityEvent[]): Promise<SecurityEvent[]>;
    private getEventKey;
}
export declare class DatabaseSink implements EventSink {
    private connectionString;
    constructor(connectionString: string);
    write(events: SecurityEvent[]): Promise<void>;
    flush(): Promise<void>;
}
export declare class APISink implements EventSink {
    private endpoint;
    private headers;
    constructor(endpoint: string, headers?: Record<string, string>);
    write(events: SecurityEvent[]): Promise<void>;
    flush(): Promise<void>;
}
export declare class WebSocketSink implements EventSink {
    private websockets;
    addWebSocket(ws: WebSocket): void;
    write(events: SecurityEvent[]): Promise<void>;
    flush(): Promise<void>;
}
export declare class ConsoleSink implements EventSink {
    write(events: SecurityEvent[]): Promise<void>;
    flush(): Promise<void>;
}
export declare class ProductionPipelineFactory {
    static createEnterpriseHybridPipeline(environment: 'small' | 'large' | 'cloud' | 'financial'): EventStreamingPipeline;
    static createDemoPipeline(): EventStreamingPipeline;
    static createCloudflareEdgePipeline(): EventStreamingPipeline;
}
export {};
//# sourceMappingURL=EventStreamingPipeline.d.ts.map
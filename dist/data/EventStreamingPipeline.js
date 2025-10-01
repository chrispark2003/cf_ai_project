import { TrafficSimulator } from './TrafficSimulator';
import { PRODUCTION_CONFIGS } from './ProductionConfig';
export class EventStreamingPipeline {
    simulator;
    processors;
    sinks;
    config;
    buffer;
    isRunning = false;
    metrics;
    constructor(trafficConfig, streamingConfig) {
        this.simulator = new TrafficSimulator(trafficConfig);
        this.processors = [];
        this.sinks = [];
        this.config = streamingConfig;
        this.buffer = [];
        this.metrics = new StreamingMetrics();
    }
    addProcessor(processor) {
        this.processors.push(processor);
    }
    addSink(sink) {
        this.sinks.push(sink);
    }
    async start() {
        if (this.isRunning) {
            throw new Error('Pipeline is already running');
        }
        this.isRunning = true;
        console.log('Starting EventStreamingPipeline...');
        this.startFlushTimer();
        try {
            for await (const event of this.simulator.streamEvents()) {
                if (!this.isRunning)
                    break;
                await this.processEvent(event);
                this.metrics.incrementEventsProcessed();
                if (this.buffer.length >= this.config.backpressureThreshold) {
                    await this.flush();
                }
            }
        }
        catch (error) {
            console.error('Streaming pipeline error:', error);
            this.metrics.incrementErrors();
            throw error;
        }
    }
    async stop() {
        console.log('Stopping EventStreamingPipeline...');
        this.isRunning = false;
        await this.flush();
        await Promise.all(this.sinks.map(sink => sink.flush()));
        console.log('EventStreamingPipeline stopped');
    }
    async processEvent(event) {
        let processedEvent = event;
        for (const processor of this.processors) {
            const result = await processor.process([processedEvent]);
            if (result.length > 0) {
                processedEvent = result[0];
            }
            else {
                return;
            }
        }
        this.buffer.push(processedEvent);
    }
    async flush() {
        if (this.buffer.length === 0)
            return;
        const events = this.buffer.splice(0, this.config.batchSize);
        await Promise.all(this.sinks.map(sink => this.retryOperation(() => sink.write(events))));
        this.metrics.incrementEventsFlushed(events.length);
    }
    startFlushTimer() {
        setInterval(async () => {
            if (this.isRunning && this.buffer.length > 0) {
                await this.flush();
            }
        }, this.config.flushInterval);
    }
    async retryOperation(operation, attempt = 1) {
        try {
            return await operation();
        }
        catch (error) {
            if (attempt >= this.config.maxRetries) {
                this.metrics.incrementErrors();
                throw error;
            }
            const delay = Math.min(1000 * Math.pow(2, attempt - 1), 30000);
            await new Promise(resolve => setTimeout(resolve, delay));
            return this.retryOperation(operation, attempt + 1);
        }
    }
    getMetrics() {
        return this.metrics;
    }
}
class StreamingMetrics {
    eventsProcessed = 0;
    eventsFlushed = 0;
    errors = 0;
    startTime = Date.now();
    incrementEventsProcessed() {
        this.eventsProcessed++;
    }
    incrementEventsFlushed(count) {
        this.eventsFlushed += count;
    }
    incrementErrors() {
        this.errors++;
    }
    getEventsPerSecond() {
        const runtime = (Date.now() - this.startTime) / 1000;
        return runtime > 0 ? this.eventsProcessed / runtime : 0;
    }
    getMetrics() {
        return {
            eventsProcessed: this.eventsProcessed,
            eventsFlushed: this.eventsFlushed,
            errors: this.errors,
            eventsPerSecond: this.getEventsPerSecond(),
            uptime: Date.now() - this.startTime
        };
    }
}
export class ThreatEnrichmentProcessor {
    async process(events) {
        return events.map(event => ({
            ...event,
            enrichment: {
                geoLocation: this.lookupGeoLocation(event.sourceIP),
                reputation: this.lookupReputation(event.sourceIP),
                asn: this.lookupASN(event.sourceIP)
            }
        }));
    }
    lookupGeoLocation(ip) {
        return { country: 'US', city: 'Unknown' };
    }
    lookupReputation(ip) {
        return Math.floor(Math.random() * 100);
    }
    lookupASN(ip) {
        return { asn: 'AS0000', org: 'Unknown' };
    }
}
export class EventFilterProcessor {
    minThreatScore;
    allowedSeverities;
    constructor(minThreatScore = 0, allowedSeverities = ['low', 'medium', 'high', 'critical']) {
        this.minThreatScore = minThreatScore;
        this.allowedSeverities = allowedSeverities;
    }
    async process(events) {
        return events.filter(event => event.threatScore >= this.minThreatScore &&
            this.allowedSeverities.includes(event.severity));
    }
}
export class EventDeduplicationProcessor {
    recentEvents = new Map();
    ttl = 60000;
    async process(events) {
        const now = Date.now();
        const deduplicated = [];
        for (const event of events) {
            const key = this.getEventKey(event);
            const lastSeen = this.recentEvents.get(key);
            if (!lastSeen || now - lastSeen > this.ttl) {
                this.recentEvents.set(key, now);
                deduplicated.push(event);
            }
        }
        for (const [key, timestamp] of this.recentEvents.entries()) {
            if (now - timestamp > this.ttl) {
                this.recentEvents.delete(key);
            }
        }
        return deduplicated;
    }
    getEventKey(event) {
        return `${event.sourceIP}-${event.destinationIP}-${event.protocol}-${event.severity}`;
    }
}
export class DatabaseSink {
    connectionString;
    constructor(connectionString) {
        this.connectionString = connectionString;
    }
    async write(events) {
        console.log(`Writing ${events.length} events to database`);
        await new Promise(resolve => setTimeout(resolve, 10));
    }
    async flush() {
        console.log('Flushing database connection');
    }
}
export class APISink {
    endpoint;
    headers;
    constructor(endpoint, headers = {}) {
        this.endpoint = endpoint;
        this.headers = headers;
    }
    async write(events) {
        const response = await fetch(this.endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...this.headers
            },
            body: JSON.stringify({ events })
        });
        if (!response.ok) {
            throw new Error(`API write failed: ${response.status}`);
        }
    }
    async flush() {
    }
}
export class WebSocketSink {
    websockets = new Set();
    addWebSocket(ws) {
        this.websockets.add(ws);
        ws.addEventListener('close', () => {
            this.websockets.delete(ws);
        });
    }
    async write(events) {
        const message = JSON.stringify({ type: 'security_events', events });
        for (const ws of this.websockets) {
            if (ws.readyState === WebSocket.OPEN) {
                ws.send(message);
            }
        }
    }
    async flush() {
        const message = JSON.stringify({ type: 'flush' });
        for (const ws of this.websockets) {
            if (ws.readyState === WebSocket.OPEN) {
                ws.send(message);
            }
        }
    }
}
export class ConsoleSink {
    async write(events) {
        events.forEach(event => {
            console.log(`[${event.severity.toUpperCase()}] ${event.timestamp}: ${event.description} (${event.sourceIP})`);
        });
    }
    async flush() {
        console.log('--- Event Stream Flush ---');
    }
}
export class ProductionPipelineFactory {
    static createEnterpriseHybridPipeline(environment) {
        const configMap = {
            small: PRODUCTION_CONFIGS.SMALL_ENTERPRISE,
            large: PRODUCTION_CONFIGS.LARGE_ENTERPRISE,
            cloud: PRODUCTION_CONFIGS.CLOUD_PROVIDER,
            financial: PRODUCTION_CONFIGS.FINANCIAL_SERVICES
        };
        const trafficConfig = configMap[environment];
        if (!trafficConfig) {
            throw new Error(`No configuration found for environment: ${environment}`);
        }
        const streamingConfig = {
            batchSize: 1000,
            flushInterval: 5000,
            maxRetries: 3,
            backpressureThreshold: 10000,
            compressionEnabled: true,
            encryptionEnabled: environment === 'financial'
        };
        const pipeline = new EventStreamingPipeline(trafficConfig, streamingConfig);
        pipeline.addProcessor(new ThreatEnrichmentProcessor());
        pipeline.addProcessor(new EventDeduplicationProcessor());
        pipeline.addProcessor(new EventFilterProcessor(20));
        pipeline.addSink(new DatabaseSink('postgresql://security:password@db:5432/events'));
        pipeline.addSink(new APISink('https://siem.company.com/api/events', {
            'Authorization': 'Bearer enterprise-token'
        }));
        return pipeline;
    }
    static createDemoPipeline() {
        const pipeline = new EventStreamingPipeline(PRODUCTION_CONFIGS.DEMO, {
            batchSize: 100,
            flushInterval: 2000,
            maxRetries: 2,
            backpressureThreshold: 500,
            compressionEnabled: false,
            encryptionEnabled: false
        });
        pipeline.addProcessor(new ThreatEnrichmentProcessor());
        pipeline.addProcessor(new EventFilterProcessor(10));
        pipeline.addSink(new ConsoleSink());
        pipeline.addSink(new WebSocketSink());
        return pipeline;
    }
    static createCloudflareEdgePipeline() {
        const pipeline = new EventStreamingPipeline(PRODUCTION_CONFIGS.CLOUD_PROVIDER, {
            batchSize: 5000,
            flushInterval: 1000,
            maxRetries: 5,
            backpressureThreshold: 50000,
            compressionEnabled: true,
            encryptionEnabled: true
        });
        pipeline.addProcessor(new EventFilterProcessor(30));
        pipeline.addProcessor(new EventDeduplicationProcessor());
        pipeline.addSink(new APISink('https://analytics.cloudflare.com/api/events'));
        pipeline.addSink(new WebSocketSink());
        return pipeline;
    }
}
//# sourceMappingURL=EventStreamingPipeline.js.map
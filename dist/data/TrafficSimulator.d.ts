import { SecurityEvent } from '../types';
export interface TrafficConfig {
    baselineEventsPerSecond: number;
    businessHourMultiplier: number;
    weekendReduction: number;
    regions: {
        name: string;
        weight: number;
        ipRanges: string[];
        timeZoneOffset: number;
    }[];
    attackProbabilities: {
        ddos: number;
        bruteForce: number;
        portScan: number;
        malware: number;
    };
    realDataSource?: {
        enabled: boolean;
        endpoint: string;
        ratio: number;
    };
}
export declare class TrafficSimulator {
    private config;
    private baselineGenerators;
    private attackGenerators;
    private randomSeed;
    constructor(config: TrafficConfig, seed?: number);
    generateTrafficWindow(startTime: number, durationMs: number): Promise<SecurityEvent[]>;
    streamEvents(): AsyncGenerator<SecurityEvent, never, unknown>;
    private calculateEventRate;
    private generateBaselineTraffic;
    private generateLegitimateEvent;
    private maybeGenerateAttacks;
    private generateAttackScenario;
    private initializeGenerators;
    private poissonRandom;
    private normalRandom;
    private logNormalRandom;
    private selectRandomRegion;
    private selectProtocol;
    private generateRealisticIP;
    private generateInternalIP;
    private generateEventId;
    private generateLegitimateDescription;
    private getNextEventInterval;
    private getStreamingInterval;
    private sortEventsByTime;
    private sleep;
    private fetchRealEvents;
}
//# sourceMappingURL=TrafficSimulator.d.ts.map
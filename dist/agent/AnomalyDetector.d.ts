import { SecurityEvent } from '../types';
export interface ThreatScore {
    score: number;
    factors: {
        ipReputation: number;
        requestPattern: number;
        geolocation: number;
        timing: number;
    };
    severity: 'low' | 'medium' | 'high' | 'critical';
    recommendations: string[];
}
export interface AnomalyResult {
    isAnomaly: boolean;
    type: 'ddos' | 'brute_force' | 'port_scan' | 'malware_c2' | 'normal';
    confidence: number;
    details: string;
}
export declare class AnomalyDetector {
    private baseline;
    private ipReputation;
    detectDDoS(events: SecurityEvent[]): AnomalyResult;
    detectBruteForce(events: SecurityEvent[]): AnomalyResult;
    detectPortScan(events: SecurityEvent[]): AnomalyResult;
    detectMalwareC2(events: SecurityEvent[]): AnomalyResult;
    calculateThreatScore(event: SecurityEvent): ThreatScore;
    private checkIPReputation;
    private analyzeRequestPattern;
    private analyzeGeolocation;
    private analyzeTiming;
    private calculateRequestRate;
    private generateRecommendations;
    updateBaseline(events: SecurityEvent[]): void;
    calculateZScore(value: number, mean: number, stdDev: number): number;
}
//# sourceMappingURL=AnomalyDetector.d.ts.map
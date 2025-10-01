import { SecurityEvent } from '../types';
export declare class SecurityUtils {
    static calculateThreatScore(event: SecurityEvent): number;
    static getThreatSeverity(score: number): 'low' | 'medium' | 'high' | 'critical';
    static extractIPs(text: string): string[];
    static extractDomains(text: string): string[];
    static parseTimeframe(text: string): {
        start: number;
        end: number;
    } | null;
    private static isKnownMaliciousIP;
    private static isSuspiciousGeolocation;
    private static isUnusualTimePattern;
    static generateSecuritySummary(events: SecurityEvent[]): string;
    static formatThreatIntel(threats: any[]): string;
    static isValidIP(ip: string): boolean;
    static generateRecommendations(events: SecurityEvent[]): string[];
    private static getHighVolumeIPs;
}
//# sourceMappingURL=SecurityUtils.d.ts.map
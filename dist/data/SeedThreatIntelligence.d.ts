export interface ThreatIntelSeedData {
    indicator: string;
    type: 'ip' | 'domain' | 'hash' | 'pattern';
    reputation: number;
    description: string;
    category: string;
    sources: string[];
    firstSeen: number;
    lastSeen: number;
}
export declare const THREAT_INTELLIGENCE_SEEDS: ThreatIntelSeedData[];
export declare function generateEmbeddingText(seed: ThreatIntelSeedData): string;
export declare function seedVectorize(ai: Ai, vectorize: VectorizeIndex): Promise<{
    success: boolean;
    indexed: number;
    errors: string[];
}>;
//# sourceMappingURL=SeedThreatIntelligence.d.ts.map
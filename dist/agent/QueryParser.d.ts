export interface ParsedCommand {
    action: 'lookup' | 'status' | 'investigate' | 'block' | 'analyze' | 'show' | 'search';
    entities: {
        ips?: string[];
        domains?: string[];
        timeframe?: {
            start: number;
            end: number;
        };
        threatTypes?: string[];
        severity?: string[];
    };
    originalQuery: string;
    confidence: number;
}
export declare class QueryParser {
    private ipRegex;
    private domainRegex;
    parse(query: string): ParsedCommand;
    private detectAction;
    private extractEntities;
    private extractTimeframe;
    private extractThreatTypes;
    private extractSeverity;
    private calculateConfidence;
    static getExamples(): string[];
}
//# sourceMappingURL=QueryParser.d.ts.map
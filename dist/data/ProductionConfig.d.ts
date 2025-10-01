import { TrafficConfig } from './TrafficSimulator';
import { SecurityEvent } from '../types';
export declare const PRODUCTION_CONFIGS: Record<string, TrafficConfig>;
export interface DataSourceConnector {
    name: string;
    type: 'cloudflare' | 'siem' | 'netflow' | 'syslog' | 'custom';
    config: any;
    transform: (rawData: any) => SecurityEvent[];
}
export declare const DATA_SOURCE_CONNECTORS: Record<string, DataSourceConnector>;
export interface ProductionDeploymentConfig {
    environment: 'development' | 'staging' | 'production';
    scaling: {
        minInstances: number;
        maxInstances: number;
        targetCPU: number;
        targetMemory: number;
    };
    monitoring: {
        metrics: boolean;
        logging: boolean;
        alerting: boolean;
        healthCheck: string;
    };
    security: {
        encryption: boolean;
        authentication: boolean;
        rateLimit: number;
        ipWhitelist: string[];
    };
}
export declare const DEPLOYMENT_CONFIGS: Record<string, ProductionDeploymentConfig>;
//# sourceMappingURL=ProductionConfig.d.ts.map
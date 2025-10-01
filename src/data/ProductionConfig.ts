/**
 * Production-grade configuration for enterprise traffic simulation
 * Designed for real-world security infrastructure integration
 */

import { TrafficConfig } from './TrafficSimulator';
import { SecurityEvent } from '../types';

/**
 * Enterprise-grade configuration profiles
 */
export const PRODUCTION_CONFIGS: Record<string, TrafficConfig> = {
  // Small enterprise (1K-10K employees)
  SMALL_ENTERPRISE: {
    baselineEventsPerSecond: 50,
    businessHourMultiplier: 3.5,
    weekendReduction: 0.3,

    regions: [
      {
        name: 'North America',
        weight: 0.6,
        ipRanges: ['192.168.0.0/16', '10.0.0.0/8'],
        timeZoneOffset: -5 // EST
      },
      {
        name: 'Europe',
        weight: 0.25,
        ipRanges: ['172.16.0.0/12'],
        timeZoneOffset: 1 // CET
      },
      {
        name: 'Asia Pacific',
        weight: 0.15,
        ipRanges: ['10.100.0.0/16'],
        timeZoneOffset: 8 // CST
      }
    ],

    attackProbabilities: {
      ddos: 0.002,        // Once every 500 days
      bruteForce: 0.1,    // Once every 10 days
      portScan: 0.05,     // Once every 20 days
      malware: 0.01       // Once every 100 days
    },

    realDataSource: {
      enabled: false,
      endpoint: '',
      ratio: 0
    }
  },

  // Large enterprise (50K+ employees)
  LARGE_ENTERPRISE: {
    baselineEventsPerSecond: 500,
    businessHourMultiplier: 4.2,
    weekendReduction: 0.4,

    regions: [
      {
        name: 'Global Headquarters',
        weight: 0.4,
        ipRanges: ['10.0.0.0/8'],
        timeZoneOffset: -5
      },
      {
        name: 'EMEA Operations',
        weight: 0.3,
        ipRanges: ['172.16.0.0/12'],
        timeZoneOffset: 1
      },
      {
        name: 'APAC Operations',
        weight: 0.2,
        ipRanges: ['192.168.0.0/16'],
        timeZoneOffset: 8
      },
      {
        name: 'Remote Workers',
        weight: 0.1,
        ipRanges: ['203.0.113.0/24'], // External IPs
        timeZoneOffset: 0
      }
    ],

    attackProbabilities: {
      ddos: 0.01,         // Once every 100 days
      bruteForce: 0.2,    // Once every 5 days
      portScan: 0.1,      // Once every 10 days
      malware: 0.05       // Once every 20 days
    },

    realDataSource: {
      enabled: true,
      endpoint: '/api/security-events',
      ratio: 0.7 // 70% real data, 30% simulation
    }
  },

  // Cloud service provider
  CLOUD_PROVIDER: {
    baselineEventsPerSecond: 5000,
    businessHourMultiplier: 2.1, // More even distribution
    weekendReduction: 0.8,

    regions: [
      {
        name: 'US-East',
        weight: 0.35,
        ipRanges: ['10.10.0.0/16'],
        timeZoneOffset: -5
      },
      {
        name: 'US-West',
        weight: 0.25,
        ipRanges: ['10.20.0.0/16'],
        timeZoneOffset: -8
      },
      {
        name: 'EU-Central',
        weight: 0.2,
        ipRanges: ['10.30.0.0/16'],
        timeZoneOffset: 1
      },
      {
        name: 'Asia-Pacific',
        weight: 0.2,
        ipRanges: ['10.40.0.0/16'],
        timeZoneOffset: 8
      }
    ],

    attackProbabilities: {
      ddos: 0.1,          // Daily attacks
      bruteForce: 0.5,    // Multiple per day
      portScan: 0.3,      // Regular reconnaissance
      malware: 0.2        // Frequent attempts
    },

    realDataSource: {
      enabled: true,
      endpoint: '/api/cloudflare-logs',
      ratio: 0.9 // Mostly real data with simulation fill
    }
  },

  // Financial services (high security)
  FINANCIAL_SERVICES: {
    baselineEventsPerSecond: 200,
    businessHourMultiplier: 5.0, // Strong business hour pattern
    weekendReduction: 0.1, // Minimal weekend activity

    regions: [
      {
        name: 'Trading Floor - NYC',
        weight: 0.4,
        ipRanges: ['172.20.0.0/16'],
        timeZoneOffset: -5
      },
      {
        name: 'Trading Floor - London',
        weight: 0.3,
        ipRanges: ['172.21.0.0/16'],
        timeZoneOffset: 0
      },
      {
        name: 'Trading Floor - Tokyo',
        weight: 0.2,
        ipRanges: ['172.22.0.0/16'],
        timeZoneOffset: 9
      },
      {
        name: 'Retail Banking',
        weight: 0.1,
        ipRanges: ['172.23.0.0/16'],
        timeZoneOffset: -5
      }
    ],

    attackProbabilities: {
      ddos: 0.05,         // Weekly attempts
      bruteForce: 0.3,    // Regular attempts
      portScan: 0.2,      // Frequent reconnaissance
      malware: 0.1        // APT attempts
    },

    realDataSource: {
      enabled: true,
      endpoint: '/api/siem-feed',
      ratio: 0.8
    }
  },

  // Demo configuration for Cloudflare assessment
  DEMO: {
    baselineEventsPerSecond: 10,
    businessHourMultiplier: 2.0,
    weekendReduction: 0.7,

    regions: [
      {
        name: 'Demo Region A',
        weight: 0.6,
        ipRanges: ['192.168.1.0/24'],
        timeZoneOffset: -5
      },
      {
        name: 'Demo Region B',
        weight: 0.4,
        ipRanges: ['10.0.0.0/24'],
        timeZoneOffset: 1
      }
    ],

    attackProbabilities: {
      ddos: 0.5,          // Frequent for demo
      bruteForce: 0.3,
      portScan: 0.2,
      malware: 0.1
    },

    realDataSource: {
      enabled: false,
      endpoint: '',
      ratio: 0
    }
  }
};

/**
 * Data source connectors for production integration
 */
export interface DataSourceConnector {
  name: string;
  type: 'cloudflare' | 'siem' | 'netflow' | 'syslog' | 'custom';
  config: any;
  transform: (rawData: any) => SecurityEvent[];
}

export const DATA_SOURCE_CONNECTORS: Record<string, DataSourceConnector> = {
  CLOUDFLARE_LOGS: {
    name: 'Cloudflare Access Logs',
    type: 'cloudflare',
    config: {
      endpoint: 'https://api.cloudflare.com/client/v4/zones/{zone_id}/logs/received',
      headers: {
        'Authorization': 'Bearer {api_token}',
        'Content-Type': 'application/json'
      },
      pollInterval: 60000 // 1 minute
    },
    transform: (rawData) => {
      // Transform Cloudflare log format to SecurityEvent format
      return rawData.map((log: any) => ({
        id: `cf_${log.ray_id}`,
        timestamp: new Date(log.datetime).getTime(),
        sourceIP: log.client_ip,
        destinationIP: log.edge_server_ip,
        protocol: log.protocol,
        requestCount: 1,
        threatScore: calculateCloudflareTheatScore(log),
        severity: mapCloudflareSeverity(log.threat_score),
        description: `${log.method} ${log.uri} - ${log.status}`,
        blocked: log.action === 'blocked'
      }));
    }
  },

  SPLUNK_SIEM: {
    name: 'Splunk SIEM Integration',
    type: 'siem',
    config: {
      endpoint: 'https://splunk.company.com:8089/services/search/jobs/export',
      auth: {
        username: '{username}',
        password: '{password}'
      },
      search: 'search index=security earliest=-1h | table _time, src_ip, dest_ip, action, threat_score',
      outputMode: 'json'
    },
    transform: (rawData) => {
      return rawData.results.map((event: any) => ({
        id: `splunk_${event._time}_${Math.random()}`,
        timestamp: new Date(event._time).getTime(),
        sourceIP: event.src_ip,
        destinationIP: event.dest_ip,
        protocol: 'TCP', // Default for SIEM events
        requestCount: 1,
        threatScore: parseInt(event.threat_score) || 0,
        severity: mapSiemSeverity(event.threat_score),
        description: `SIEM Alert: ${event.action}`,
        blocked: event.action === 'blocked'
      }));
    }
  },

  NETFLOW_ANALYZER: {
    name: 'NetFlow/sFlow Integration',
    type: 'netflow',
    config: {
      collector: {
        host: 'netflow.company.com',
        port: 2055,
        protocol: 'udp'
      },
      aggregation: {
        interval: 300, // 5 minutes
        topTalkers: 100
      }
    },
    transform: (rawData) => {
      return rawData.flows.map((flow: any) => ({
        id: `netflow_${flow.flow_id}`,
        timestamp: flow.first_switched * 1000,
        sourceIP: flow.src_addr,
        destinationIP: flow.dst_addr,
        protocol: flow.protocol === 6 ? 'TCP' : flow.protocol === 17 ? 'UDP' : 'OTHER',
        requestCount: flow.packet_count,
        threatScore: calculateNetflowThreatScore(flow),
        severity: flow.packet_count > 10000 ? 'high' : 'low',
        description: `NetFlow: ${flow.src_port} -> ${flow.dst_port}`,
        blocked: false
      }));
    }
  }
};

// Helper functions for data transformation
function calculateCloudflareTheatScore(log: any): number {
  let score = 0;

  // High request rate
  if (log.request_count > 1000) score += 30;

  // Known bad status codes
  if ([429, 403, 444].includes(log.status)) score += 20;

  // Suspicious user agents
  if (log.user_agent.includes('bot') || log.user_agent.includes('crawler')) {
    score += 10;
  }

  // Geographic risk
  if (['CN', 'RU', 'KP'].includes(log.country)) score += 15;

  return Math.min(score, 100);
}

function mapCloudflareSeverity(threatScore: number): 'low' | 'medium' | 'high' | 'critical' {
  if (threatScore >= 80) return 'critical';
  if (threatScore >= 60) return 'high';
  if (threatScore >= 40) return 'medium';
  return 'low';
}

function mapSiemSeverity(threatScore: string): 'low' | 'medium' | 'high' | 'critical' {
  const score = parseInt(threatScore) || 0;
  if (score >= 8) return 'critical';
  if (score >= 6) return 'high';
  if (score >= 4) return 'medium';
  return 'low';
}

function calculateNetflowThreatScore(flow: any): number {
  let score = 0;

  // High packet/byte ratios suggest scanning
  if (flow.packet_count > 100 && flow.byte_count / flow.packet_count < 100) {
    score += 40;
  }

  // Port scanning indicators
  if (flow.dst_port < 1024 && flow.packet_count < 10) {
    score += 30;
  }

  // High volume flows
  if (flow.byte_count > 100000000) { // 100MB
    score += 20;
  }

  return Math.min(score, 100);
}

/**
 * Production deployment configuration
 */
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

export const DEPLOYMENT_CONFIGS: Record<string, ProductionDeploymentConfig> = {
  PRODUCTION: {
    environment: 'production',
    scaling: {
      minInstances: 5,
      maxInstances: 50,
      targetCPU: 70,
      targetMemory: 80
    },
    monitoring: {
      metrics: true,
      logging: true,
      alerting: true,
      healthCheck: '/health'
    },
    security: {
      encryption: true,
      authentication: true,
      rateLimit: 1000, // requests per minute
      ipWhitelist: [] // Configured per deployment
    }
  },

  DEMO: {
    environment: 'development',
    scaling: {
      minInstances: 1,
      maxInstances: 3,
      targetCPU: 80,
      targetMemory: 85
    },
    monitoring: {
      metrics: true,
      logging: true,
      alerting: false,
      healthCheck: '/health'
    },
    security: {
      encryption: false,
      authentication: false,
      rateLimit: 100,
      ipWhitelist: []
    }
  }
};
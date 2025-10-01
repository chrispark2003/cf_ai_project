export const PRODUCTION_CONFIGS = {
    SMALL_ENTERPRISE: {
        baselineEventsPerSecond: 50,
        businessHourMultiplier: 3.5,
        weekendReduction: 0.3,
        regions: [
            {
                name: 'North America',
                weight: 0.6,
                ipRanges: ['192.168.0.0/16', '10.0.0.0/8'],
                timeZoneOffset: -5
            },
            {
                name: 'Europe',
                weight: 0.25,
                ipRanges: ['172.16.0.0/12'],
                timeZoneOffset: 1
            },
            {
                name: 'Asia Pacific',
                weight: 0.15,
                ipRanges: ['10.100.0.0/16'],
                timeZoneOffset: 8
            }
        ],
        attackProbabilities: {
            ddos: 0.002,
            bruteForce: 0.1,
            portScan: 0.05,
            malware: 0.01
        },
        realDataSource: {
            enabled: false,
            endpoint: '',
            ratio: 0
        }
    },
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
                ipRanges: ['203.0.113.0/24'],
                timeZoneOffset: 0
            }
        ],
        attackProbabilities: {
            ddos: 0.01,
            bruteForce: 0.2,
            portScan: 0.1,
            malware: 0.05
        },
        realDataSource: {
            enabled: true,
            endpoint: '/api/security-events',
            ratio: 0.7
        }
    },
    CLOUD_PROVIDER: {
        baselineEventsPerSecond: 5000,
        businessHourMultiplier: 2.1,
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
            ddos: 0.1,
            bruteForce: 0.5,
            portScan: 0.3,
            malware: 0.2
        },
        realDataSource: {
            enabled: true,
            endpoint: '/api/cloudflare-logs',
            ratio: 0.9
        }
    },
    FINANCIAL_SERVICES: {
        baselineEventsPerSecond: 200,
        businessHourMultiplier: 5.0,
        weekendReduction: 0.1,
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
            ddos: 0.05,
            bruteForce: 0.3,
            portScan: 0.2,
            malware: 0.1
        },
        realDataSource: {
            enabled: true,
            endpoint: '/api/siem-feed',
            ratio: 0.8
        }
    },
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
            ddos: 0.5,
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
export const DATA_SOURCE_CONNECTORS = {
    CLOUDFLARE_LOGS: {
        name: 'Cloudflare Access Logs',
        type: 'cloudflare',
        config: {
            endpoint: 'https://api.cloudflare.com/client/v4/zones/{zone_id}/logs/received',
            headers: {
                'Authorization': 'Bearer {api_token}',
                'Content-Type': 'application/json'
            },
            pollInterval: 60000
        },
        transform: (rawData) => {
            return rawData.map((log) => ({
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
            return rawData.results.map((event) => ({
                id: `splunk_${event._time}_${Math.random()}`,
                timestamp: new Date(event._time).getTime(),
                sourceIP: event.src_ip,
                destinationIP: event.dest_ip,
                protocol: 'TCP',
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
                interval: 300,
                topTalkers: 100
            }
        },
        transform: (rawData) => {
            return rawData.flows.map((flow) => ({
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
function calculateCloudflareTheatScore(log) {
    let score = 0;
    if (log.request_count > 1000)
        score += 30;
    if ([429, 403, 444].includes(log.status))
        score += 20;
    if (log.user_agent.includes('bot') || log.user_agent.includes('crawler')) {
        score += 10;
    }
    if (['CN', 'RU', 'KP'].includes(log.country))
        score += 15;
    return Math.min(score, 100);
}
function mapCloudflareSeverity(threatScore) {
    if (threatScore >= 80)
        return 'critical';
    if (threatScore >= 60)
        return 'high';
    if (threatScore >= 40)
        return 'medium';
    return 'low';
}
function mapSiemSeverity(threatScore) {
    const score = parseInt(threatScore) || 0;
    if (score >= 8)
        return 'critical';
    if (score >= 6)
        return 'high';
    if (score >= 4)
        return 'medium';
    return 'low';
}
function calculateNetflowThreatScore(flow) {
    let score = 0;
    if (flow.packet_count > 100 && flow.byte_count / flow.packet_count < 100) {
        score += 40;
    }
    if (flow.dst_port < 1024 && flow.packet_count < 10) {
        score += 30;
    }
    if (flow.byte_count > 100000000) {
        score += 20;
    }
    return Math.min(score, 100);
}
export const DEPLOYMENT_CONFIGS = {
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
            rateLimit: 1000,
            ipWhitelist: []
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
//# sourceMappingURL=ProductionConfig.js.map
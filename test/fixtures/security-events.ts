/**
 * Test fixtures for security events and threat data
 */

import { SecurityEvent, ThreatPattern, SecuritySession, ChatMessage } from '../../src/types';

export const mockSecurityEvents: SecurityEvent[] = [
  {
    id: 'ddos-attack-1',
    timestamp: Date.now() - (30 * 60 * 1000), // 30 minutes ago
    sourceIP: '192.168.1.100',
    destinationIP: '10.0.0.1',
    protocol: 'HTTP',
    requestCount: 2500,
    threatScore: 95,
    severity: 'critical',
    description: 'DDoS attack detected - high volume HTTP requests',
    blocked: true
  },
  {
    id: 'brute-force-1',
    timestamp: Date.now() - (45 * 60 * 1000), // 45 minutes ago
    sourceIP: '172.16.0.50',
    destinationIP: '10.0.0.2',
    protocol: 'HTTPS',
    requestCount: 150,
    threatScore: 78,
    severity: 'high',
    description: 'Brute force login attempts detected',
    blocked: false
  },
  {
    id: 'port-scan-1',
    timestamp: Date.now() - (60 * 60 * 1000), // 1 hour ago
    sourceIP: '203.0.113.45',
    destinationIP: '10.0.0.3',
    protocol: 'TCP',
    requestCount: 1000,
    threatScore: 65,
    severity: 'medium',
    description: 'Port scanning activity detected',
    blocked: false
  },
  {
    id: 'normal-traffic-1',
    timestamp: Date.now() - (15 * 60 * 1000), // 15 minutes ago
    sourceIP: '8.8.8.8',
    destinationIP: '10.0.0.4',
    protocol: 'HTTPS',
    requestCount: 25,
    threatScore: 15,
    severity: 'low',
    description: 'Normal web traffic',
    blocked: false
  },
  {
    id: 'malware-c2-1',
    timestamp: Date.now() - (2 * 60 * 60 * 1000), // 2 hours ago
    sourceIP: '198.51.100.75',
    destinationIP: '10.0.0.5',
    protocol: 'HTTPS',
    requestCount: 50,
    threatScore: 88,
    severity: 'critical',
    description: 'Malware C&C communication detected',
    blocked: true
  }
];

export const mockThreatPatterns: ThreatPattern[] = [
  {
    id: 'ddos-http-flood',
    name: 'HTTP Flood DDoS',
    description: 'High volume HTTP requests from multiple sources',
    indicators: ['high_request_rate', 'multiple_source_ips', 'same_target'],
    severity: 9,
    category: 'ddos'
  },
  {
    id: 'brute-force-ssh',
    name: 'SSH Brute Force',
    description: 'Multiple failed SSH login attempts',
    indicators: ['repeated_login_failures', 'ssh_protocol', 'sequential_attempts'],
    severity: 7,
    category: 'bruteforce'
  },
  {
    id: 'port-scanning',
    name: 'Network Port Scanning',
    description: 'Sequential access to multiple ports',
    indicators: ['sequential_port_access', 'tcp_syn_flood', 'reconnaissance'],
    severity: 5,
    category: 'scanning'
  },
  {
    id: 'malware-beacon',
    name: 'Malware Beaconing',
    description: 'Regular communication with C&C servers',
    indicators: ['regular_intervals', 'encrypted_payload', 'suspicious_domain'],
    severity: 8,
    category: 'malware'
  }
];

export const mockThreatIntelligence = [
  {
    id: 'threat-ip-1',
    indicator: '192.168.1.100',
    type: 'ip',
    reputation: 15, // Low reputation (0-100 scale)
    sources: ['internal-honeypot', 'threat-feed-alpha'],
    lastSeen: Date.now() - (60 * 60 * 1000),
    description: 'Known botnet member - DDoS attacks'
  },
  {
    id: 'threat-domain-1',
    indicator: 'malicious.example.com',
    type: 'domain',
    reputation: 5,
    sources: ['domain-analysis', 'threat-feed-beta'],
    lastSeen: Date.now() - (3 * 60 * 60 * 1000),
    description: 'Malware C&C domain'
  },
  {
    id: 'threat-ip-2',
    indicator: '172.16.0.50',
    type: 'ip',
    reputation: 25,
    sources: ['failed-auth-logs'],
    lastSeen: Date.now() - (30 * 60 * 1000),
    description: 'Brute force attack source'
  }
];

export const mockSecuritySession: SecuritySession = {
  id: 'test-session-123',
  userId: 'security-analyst-1',
  startTime: Date.now() - (2 * 60 * 60 * 1000), // 2 hours ago
  lastActivity: Date.now() - (5 * 60 * 1000), // 5 minutes ago
  conversationHistory: [
    {
      id: 'msg-1',
      timestamp: Date.now() - (10 * 60 * 1000),
      role: 'user',
      content: 'What threats have we detected in the last hour?'
    },
    {
      id: 'msg-2',
      timestamp: Date.now() - (9 * 60 * 1000),
      role: 'assistant',
      content: 'I found 3 security events in the last hour: 1 DDoS attack (blocked), 1 brute force attempt (monitoring), and 1 port scan (investigating). The DDoS attack from 192.168.1.100 was the most severe.',
      metadata: {
        threatId: 'ddos-attack-1',
        confidence: 0.92
      }
    },
    {
      id: 'msg-3',
      timestamp: Date.now() - (5 * 60 * 1000),
      role: 'user',
      content: 'Tell me more about the brute force attempt'
    }
  ],
  context: {
    activeInvestigations: ['brute-force-1', 'port-scan-1'],
    threatLevel: 'high',
    preferences: {
      autoBlock: true,
      alertThreshold: 70,
      timeZone: 'UTC'
    }
  }
};

export const mockChatMessages: ChatMessage[] = [
  {
    id: 'chat-1',
    timestamp: Date.now() - (30 * 60 * 1000),
    role: 'user',
    content: 'Show me suspicious IPs from the last hour'
  },
  {
    id: 'chat-2',
    timestamp: Date.now() - (29 * 60 * 1000),
    role: 'assistant',
    content: 'I found 2 suspicious IPs in the last hour: 192.168.1.100 (threat score: 95, DDoS attack) and 172.16.0.50 (threat score: 78, brute force). The first IP has been automatically blocked.',
    metadata: {
      confidence: 0.89,
      actionTaken: 'ip_blocked'
    }
  },
  {
    id: 'chat-3',
    timestamp: Date.now() - (15 * 60 * 1000),
    role: 'user',
    content: 'Block 172.16.0.50 as well'
  },
  {
    id: 'chat-4',
    timestamp: Date.now() - (14 * 60 * 1000),
    role: 'assistant',
    content: 'IP 172.16.0.50 has been added to the block list. All traffic from this address will now be automatically dropped.',
    metadata: {
      confidence: 0.95,
      actionTaken: 'ip_blocked'
    }
  }
];

// Demo scenarios for testing different attack types
export const demoScenarios = {
  ddosAttack: {
    name: 'DDoS Attack Simulation',
    duration: 300000, // 5 minutes
    events: Array.from({ length: 100 }, (_, i) => ({
      id: `ddos-${i}`,
      timestamp: Date.now() - (300000 - (i * 3000)),
      sourceIP: `192.168.1.${100 + (i % 50)}`,
      destinationIP: '10.0.0.1',
      protocol: 'HTTP' as const,
      requestCount: 1000 + Math.random() * 2000,
      threatScore: 85 + Math.random() * 15,
      severity: 'critical' as const,
      description: `DDoS attack wave ${Math.floor(i / 10) + 1}`,
      blocked: i > 20 // Start blocking after detection
    }))
  },

  bruteForce: {
    name: 'Brute Force Attack',
    duration: 1800000, // 30 minutes
    events: Array.from({ length: 50 }, (_, i) => ({
      id: `brute-${i}`,
      timestamp: Date.now() - (1800000 - (i * 36000)),
      sourceIP: '172.16.0.50',
      destinationIP: '10.0.0.2',
      protocol: 'HTTPS' as const,
      requestCount: 10 + Math.random() * 20,
      threatScore: 60 + Math.random() * 20,
      severity: (i > 30 ? 'high' : 'medium') as const,
      description: `Brute force attempt ${i + 1}`,
      blocked: false
    }))
  },

  portScan: {
    name: 'Port Scanning Activity',
    duration: 600000, // 10 minutes
    events: Array.from({ length: 200 }, (_, i) => ({
      id: `scan-${i}`,
      timestamp: Date.now() - (600000 - (i * 3000)),
      sourceIP: '203.0.113.45',
      destinationIP: '10.0.0.3',
      protocol: 'TCP' as const,
      requestCount: 1,
      threatScore: 40 + Math.random() * 30,
      severity: 'medium' as const,
      description: `Port scan on port ${8000 + i}`,
      blocked: false
    }))
  }
};

// Helper functions for test data generation
export const generateRandomSecurityEvent = (): SecurityEvent => {
  const severities: Array<SecurityEvent['severity']> = ['low', 'medium', 'high', 'critical'];
  const protocols: Array<SecurityEvent['protocol']> = ['HTTP', 'HTTPS', 'TCP', 'UDP'];

  return {
    id: `event-${Math.random().toString(36).substring(7)}`,
    timestamp: Date.now() - Math.random() * 86400000, // Random time in last 24h
    sourceIP: `${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}`,
    protocol: protocols[Math.floor(Math.random() * protocols.length)],
    requestCount: Math.floor(Math.random() * 3000),
    threatScore: Math.floor(Math.random() * 100),
    severity: severities[Math.floor(Math.random() * severities.length)],
    description: 'Random test event',
    blocked: Math.random() > 0.7
  };
};

export const generateSecurityEventBatch = (count: number): SecurityEvent[] =>
  Array.from({ length: count }, generateRandomSecurityEvent);
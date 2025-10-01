/**
 * Threat Intelligence Seed Data
 * Provides initial IOCs and threat patterns for Vectorize
 */

import { ThreatIntel } from '../types';

export interface ThreatIntelSeedData {
  indicator: string;
  type: 'ip' | 'domain' | 'hash' | 'pattern';
  reputation: number; // 0-100, higher is more malicious
  description: string;
  category: string;
  sources: string[];
  firstSeen: number;
  lastSeen: number;
}

/**
 * Seed data for threat intelligence database
 * Based on common malicious indicators and attack patterns
 */
export const THREAT_INTELLIGENCE_SEEDS: ThreatIntelSeedData[] = [
  // Known Malicious IPs (Tor Exit Nodes, Botnets, C2 Servers)
  {
    indicator: '185.220.101.0/24',
    type: 'ip',
    reputation: 85,
    description: 'Known Tor exit node range - high anonymity network usage',
    category: 'tor',
    sources: ['TorProject', 'Cloudflare Radar'],
    firstSeen: Date.now() - 90 * 24 * 60 * 60 * 1000,
    lastSeen: Date.now() - 2 * 60 * 60 * 1000
  },
  {
    indicator: '45.142.212.0/24',
    type: 'ip',
    reputation: 95,
    description: 'Bulletproof hosting - known for hosting malware C2 servers',
    category: 'malware_c2',
    sources: ['Spamhaus', 'AlienVault OTX'],
    firstSeen: Date.now() - 180 * 24 * 60 * 60 * 1000,
    lastSeen: Date.now() - 6 * 60 * 60 * 1000
  },
  {
    indicator: '91.240.118.0/24',
    type: 'ip',
    reputation: 88,
    description: 'Mirai botnet C2 infrastructure',
    category: 'botnet',
    sources: ['Cloudflare Radar', 'Abuse.ch'],
    firstSeen: Date.now() - 60 * 24 * 60 * 60 * 1000,
    lastSeen: Date.now() - 12 * 60 * 60 * 1000
  },
  {
    indicator: '103.109.247.0/24',
    type: 'ip',
    reputation: 92,
    description: 'DDoS botnet source - Observed in multiple amplification attacks',
    category: 'ddos',
    sources: ['Cloudflare', 'Akamai SOTI'],
    firstSeen: Date.now() - 45 * 24 * 60 * 60 * 1000,
    lastSeen: Date.now() - 1 * 60 * 60 * 1000
  },
  {
    indicator: '194.165.16.0/24',
    type: 'ip',
    reputation: 78,
    description: 'Brute force attack source - SSH/RDP credential stuffing',
    category: 'bruteforce',
    sources: ['GreyNoise', 'Shodan'],
    firstSeen: Date.now() - 30 * 24 * 60 * 60 * 1000,
    lastSeen: Date.now() - 3 * 60 * 60 * 1000
  },

  // Malicious Domains
  {
    indicator: 'malware-distribution.xyz',
    type: 'domain',
    reputation: 97,
    description: 'Active malware distribution site - Trojan downloads',
    category: 'malware',
    sources: ['VirusTotal', 'URLhaus'],
    firstSeen: Date.now() - 20 * 24 * 60 * 60 * 1000,
    lastSeen: Date.now() - 5 * 60 * 60 * 1000
  },
  {
    indicator: 'phishing-bank-login.com',
    type: 'domain',
    reputation: 94,
    description: 'Phishing site impersonating banking institutions',
    category: 'phishing',
    sources: ['PhishTank', 'OpenPhish'],
    firstSeen: Date.now() - 15 * 24 * 60 * 60 * 1000,
    lastSeen: Date.now() - 2 * 60 * 60 * 1000
  },
  {
    indicator: 'c2-command-server.net',
    type: 'domain',
    reputation: 99,
    description: 'Ransomware C2 server - TrickBot variant communication',
    category: 'malware_c2',
    sources: ['Abuse.ch', 'AlienVault OTX'],
    firstSeen: Date.now() - 35 * 24 * 60 * 60 * 1000,
    lastSeen: Date.now() - 8 * 60 * 60 * 1000
  },
  {
    indicator: 'cryptominer-pool.top',
    type: 'domain',
    reputation: 82,
    description: 'Unauthorized cryptocurrency mining pool - Coinhive variant',
    category: 'cryptomining',
    sources: ['Cloudflare Radar', 'MalwareBytes'],
    firstSeen: Date.now() - 50 * 24 * 60 * 60 * 1000,
    lastSeen: Date.now() - 10 * 60 * 60 * 1000
  },

  // Malware Hashes (File IOCs)
  {
    indicator: 'a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6',
    type: 'hash',
    reputation: 100,
    description: 'WannaCry ransomware SHA256 hash',
    category: 'ransomware',
    sources: ['VirusTotal', 'MISP'],
    firstSeen: Date.now() - 365 * 24 * 60 * 60 * 1000,
    lastSeen: Date.now() - 30 * 24 * 60 * 60 * 1000
  },
  {
    indicator: 'f1e2d3c4b5a6f7e8d9c0b1a2f3e4d5c6',
    type: 'hash',
    reputation: 98,
    description: 'Emotet trojan variant - Banking credentials stealer',
    category: 'trojan',
    sources: ['VirusTotal', 'AlienVault OTX'],
    firstSeen: Date.now() - 200 * 24 * 60 * 60 * 1000,
    lastSeen: Date.now() - 15 * 24 * 60 * 60 * 1000
  },

  // Attack Patterns
  {
    indicator: 'SQL Injection - UNION SELECT',
    type: 'pattern',
    reputation: 90,
    description: 'SQL injection attack pattern using UNION SELECT',
    category: 'sqli',
    sources: ['OWASP', 'Cloudflare WAF'],
    firstSeen: Date.now() - 365 * 24 * 60 * 60 * 1000,
    lastSeen: Date.now() - 1 * 60 * 60 * 1000
  },
  {
    indicator: 'XSS - Script Tag Injection',
    type: 'pattern',
    reputation: 85,
    description: 'Cross-site scripting using <script> tag injection',
    category: 'xss',
    sources: ['OWASP', 'Cloudflare WAF'],
    firstSeen: Date.now() - 365 * 24 * 60 * 60 * 1000,
    lastSeen: Date.now() - 4 * 60 * 60 * 1000
  },
  {
    indicator: 'Path Traversal - Directory Escape',
    type: 'pattern',
    reputation: 88,
    description: 'Path traversal using ../ sequences',
    category: 'path_traversal',
    sources: ['OWASP', 'Cloudflare WAF'],
    firstSeen: Date.now() - 365 * 24 * 60 * 60 * 1000,
    lastSeen: Date.now() - 7 * 60 * 60 * 1000
  },
  {
    indicator: 'HTTP Flood - Rapid GET Requests',
    type: 'pattern',
    reputation: 80,
    description: 'DDoS attack pattern - High volume GET requests',
    category: 'ddos',
    sources: ['Cloudflare', 'Akamai'],
    firstSeen: Date.now() - 180 * 24 * 60 * 60 * 1000,
    lastSeen: Date.now() - 30 * 60 * 1000
  }
];

/**
 * Generate embedding text for Vectorize indexing
 * Combines indicator details into searchable text
 */
export function generateEmbeddingText(seed: ThreatIntelSeedData): string {
  return `${seed.indicator} ${seed.description} ${seed.category} ${seed.type} threat indicator malicious security attack`;
}

/**
 * Seed Vectorize with threat intelligence data
 * This function should be called during initial setup or data refresh
 */
export async function seedVectorize(
  ai: Ai,
  vectorize: VectorizeIndex
): Promise<{ success: boolean; indexed: number; errors: string[] }> {
  const errors: string[] = [];
  let indexed = 0;

  console.log('[SeedThreatIntelligence] Starting Vectorize seeding...');

  try {
    // Process seeds in batches to avoid overwhelming the AI service
    const batchSize = 5;
    for (let i = 0; i < THREAT_INTELLIGENCE_SEEDS.length; i += batchSize) {
      const batch = THREAT_INTELLIGENCE_SEEDS.slice(i, i + batchSize);

      for (const seed of batch) {
        try {
          // Generate embedding for the threat indicator
          const embeddingText = generateEmbeddingText(seed);
          const embeddingResult = await ai.run('@cf/baai/bge-base-en-v1.5', {
            text: embeddingText
          }) as { data?: number[][]; shape?: number[] };

          if (!embeddingResult?.data?.[0]) {
            errors.push(`Failed to generate embedding for ${seed.indicator}`);
            continue;
          }

          // Insert into Vectorize
          await vectorize.insert([
            {
              id: `threat-${seed.type}-${indexed}`,
              values: embeddingResult.data[0],
              metadata: {
                indicator: seed.indicator,
                type: seed.type,
                reputation: seed.reputation,
                description: seed.description,
                category: seed.category,
                sources: seed.sources.join(','),
                lastSeen: seed.lastSeen
              }
            }
          ]);

          indexed++;
          console.log(`[SeedThreatIntelligence] Indexed: ${seed.indicator} (${seed.type})`);
        } catch (error) {
          const errorMsg = `Failed to process ${seed.indicator}: ${error}`;
          errors.push(errorMsg);
          console.error('[SeedThreatIntelligence]', errorMsg);
        }
      }

      // Small delay between batches to avoid rate limiting
      if (i + batchSize < THREAT_INTELLIGENCE_SEEDS.length) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }

    console.log(`[SeedThreatIntelligence] Completed: ${indexed}/${THREAT_INTELLIGENCE_SEEDS.length} indexed`);

    return {
      success: indexed > 0,
      indexed,
      errors
    };
  } catch (error) {
    console.error('[SeedThreatIntelligence] Fatal error:', error);
    return {
      success: false,
      indexed,
      errors: [...errors, `Fatal error: ${error}`]
    };
  }
}

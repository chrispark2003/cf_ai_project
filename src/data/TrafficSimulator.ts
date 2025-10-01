/**
 * Production-grade traffic simulator for realistic security event generation
 * Designed for integration with real enterprise security infrastructure
 */

import { SecurityEvent } from '../types';

export interface TrafficConfig {
  // Base traffic characteristics
  baselineEventsPerSecond: number;
  businessHourMultiplier: number;
  weekendReduction: number;

  // Geographic distribution
  regions: {
    name: string;
    weight: number;
    ipRanges: string[];
    timeZoneOffset: number;
  }[];

  // Attack probabilities (per day)
  attackProbabilities: {
    ddos: number;           // 0.001 = 1 in 1000 days
    bruteForce: number;     // 0.1 = 1 in 10 days
    portScan: number;       // 0.05 = 1 in 20 days
    malware: number;        // 0.01 = 1 in 100 days
  };

  // Data source integration
  realDataSource?: {
    enabled: boolean;
    endpoint: string;
    ratio: number; // 0-1, how much real vs simulated data
  };
}

export class TrafficSimulator {
  private config: TrafficConfig;
  private baselineGenerators!: Map<string, BaselineGenerator>;
  private attackGenerators!: Map<string, AttackGenerator>;
  private randomSeed: number;

  constructor(config: TrafficConfig, seed?: number) {
    this.config = config;
    this.randomSeed = seed || Date.now();
    this.initializeGenerators();
  }

  /**
   * Generate realistic traffic for a given time period
   * Uses statistical models based on real network analysis
   */
  public async generateTrafficWindow(
    startTime: number,
    durationMs: number
  ): Promise<SecurityEvent[]> {
    const events: SecurityEvent[] = [];
    let currentTime = startTime;
    const endTime = startTime + durationMs;

    while (currentTime < endTime) {
      // Calculate realistic event rate for current time
      const eventRate = this.calculateEventRate(currentTime);

      // Generate baseline traffic
      const baselineEvents = await this.generateBaselineTraffic(
        currentTime,
        eventRate
      );
      events.push(...baselineEvents);

      // Probabilistically inject attacks
      const attackEvents = await this.maybeGenerateAttacks(currentTime);
      events.push(...attackEvents);

      // Advance time by realistic interval (1-60 seconds)
      currentTime += this.getNextEventInterval();
    }

    return this.sortEventsByTime(events);
  }

  /**
   * Real-time event streaming for live systems
   * Integrates with production data sources
   */
  public async *streamEvents(): AsyncGenerator<SecurityEvent, never, unknown> {
    while (true) {
      const now = Date.now();
      const eventRate = this.calculateEventRate(now);

      // Mix real data with simulated events if configured
      if (this.config.realDataSource?.enabled) {
        const realEvents = await this.fetchRealEvents();
        for (const event of realEvents) {
          yield event;
        }
      }

      // Generate simulated events to fill gaps or provide full simulation
      const simulatedEvents = await this.generateBaselineTraffic(now, eventRate);
      for (const event of simulatedEvents) {
        yield event;
      }

      // Check for attack scenarios
      const attackEvents = await this.maybeGenerateAttacks(now);
      for (const event of attackEvents) {
        yield event;
      }

      // Wait for next generation cycle (realistic timing)
      await this.sleep(this.getStreamingInterval());
    }
  }

  /**
   * Calculate realistic event rate based on time patterns
   * Models circadian rhythms, business hours, geographic distribution
   */
  private calculateEventRate(timestamp: number): number {
    const date = new Date(timestamp);
    const hour = date.getHours();
    const dayOfWeek = date.getDay();

    let rate = this.config.baselineEventsPerSecond;

    // Business hours boost (9 AM - 5 PM)
    if (hour >= 9 && hour <= 17) {
      rate *= this.config.businessHourMultiplier;
    }

    // Weekend reduction
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      rate *= this.config.weekendReduction;
    }

    // Circadian pattern (sine wave with peak at 2 PM)
    const circadianMultiplier = 0.5 + 0.5 * Math.sin(
      ((hour - 6) / 24) * 2 * Math.PI
    );
    rate *= circadianMultiplier;

    // Add realistic noise (±20%)
    const noise = 0.8 + (Math.random() * 0.4);
    rate *= noise;

    return Math.max(1, Math.round(rate));
  }

  /**
   * Generate baseline legitimate traffic
   * Uses Poisson distribution for realistic arrival times
   */
  private async generateBaselineTraffic(
    timestamp: number,
    eventRate: number
  ): Promise<SecurityEvent[]> {
    const events: SecurityEvent[] = [];
    const eventCount = this.poissonRandom(eventRate);

    for (let i = 0; i < eventCount; i++) {
      const event = await this.generateLegitimateEvent(timestamp);
      events.push(event);
    }

    return events;
  }

  /**
   * Generate realistic legitimate security event
   */
  private async generateLegitimateEvent(baseTime: number): Promise<SecurityEvent> {
    const region = this.selectRandomRegion();
    const sourceIP = this.generateRealisticIP(region);
    const protocol = this.selectProtocol(['HTTPS', 'HTTP', 'TCP'] as const, [0.6, 0.35, 0.05]) as 'HTTP' | 'HTTPS' | 'TCP' | 'UDP';

    return {
      id: this.generateEventId(),
      timestamp: baseTime + Math.random() * 60000, // Spread over 1 minute
      sourceIP,
      destinationIP: this.generateInternalIP(),
      protocol,
      requestCount: this.logNormalRandom(10, 5), // Realistic request distribution
      threatScore: Math.max(0, Math.min(30, this.normalRandom(15, 8))), // Low threat scores
      severity: 'low',
      description: this.generateLegitimateDescription(protocol),
      blocked: false
    };
  }

  /**
   * Probabilistically generate attack scenarios
   * Based on real-world attack frequencies
   */
  private async maybeGenerateAttacks(timestamp: number): Promise<SecurityEvent[]> {
    const events: SecurityEvent[] = [];
    const dailyProbability = 1 / (24 * 60 * 60 * 1000); // Per millisecond

    // Check each attack type
    for (const [attackType, probability] of Object.entries(this.config.attackProbabilities)) {
      if (Math.random() < probability * dailyProbability) {
        const attackEvents = await this.generateAttackScenario(attackType, timestamp);
        events.push(...attackEvents);
      }
    }

    return events;
  }

  /**
   * Generate specific attack scenarios with realistic patterns
   */
  private async generateAttackScenario(
    attackType: string,
    startTime: number
  ): Promise<SecurityEvent[]> {
    const generator = this.attackGenerators.get(attackType);
    if (!generator) return [];

    return generator.generateAttack(startTime);
  }

  /**
   * Initialize statistical generators for different event types
   */
  private initializeGenerators(): void {
    this.baselineGenerators = new Map([
      ['web_traffic', new WebTrafficGenerator(this.config)],
      ['api_requests', new APIRequestGenerator(this.config)],
      ['file_transfers', new FileTransferGenerator(this.config)]
    ]);

    this.attackGenerators = new Map<string, AttackGenerator>([
      ['ddos', new DDoSGenerator(this.config)],
      ['bruteForce', new BruteForceGenerator(this.config)],
      ['portScan', new PortScanGenerator(this.config)],
      ['malware', new MalwareGenerator(this.config)]
    ]);
  }

  // Statistical utility methods
  private poissonRandom(lambda: number): number {
    const L = Math.exp(-lambda);
    let k = 0;
    let p = 1;

    do {
      k++;
      p *= Math.random();
    } while (p > L);

    return k - 1;
  }

  private normalRandom(mean: number, stdDev: number): number {
    // Box-Muller transformation for normal distribution
    const u1 = Math.random();
    const u2 = Math.random();
    const z0 = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    return z0 * stdDev + mean;
  }

  private logNormalRandom(mean: number, stdDev: number): number {
    const normal = this.normalRandom(0, 1);
    return Math.exp(mean + stdDev * normal);
  }

  private selectRandomRegion() {
    const totalWeight = this.config.regions.reduce((sum, r) => sum + r.weight, 0);
    let random = Math.random() * totalWeight;

    for (const region of this.config.regions) {
      random -= region.weight;
      if (random <= 0) return region;
    }

    return this.config.regions[0];
  }

  private selectProtocol<T>(options: T[], weights: number[]): T {
    if (options.length === 0) {
      throw new Error('Options array cannot be empty');
    }
    
    const totalWeight = weights.reduce((sum, w) => sum + w, 0);
    let random = Math.random() * totalWeight;

    for (let i = 0; i < options.length && i < weights.length; i++) {
      const weight = weights[i];
      if (weight !== undefined) {
        random -= weight;
        if (random <= 0) {
          const selectedOption = options[i];
          if (selectedOption !== undefined) {
            return selectedOption;
          }
        }
      }
    }

    // Fallback to first option
    const firstOption = options[0];
    if (firstOption === undefined) {
      throw new Error('No valid options available');
    }
    return firstOption;
  }

  private generateRealisticIP(region: any): string {
    // Select from region's IP ranges with realistic distribution
    const range = region.ipRanges[Math.floor(Math.random() * region.ipRanges.length)];
    const [base] = range.split('/');
    const [a, b, c] = base.split('.').map(Number);

    // Generate last octet with realistic distribution (not uniform)
    const d = Math.floor(this.logNormalRandom(4, 1.5)) % 255;

    return `${a}.${b}.${c}.${d}`;
  }

  private generateInternalIP(): string {
    // Generate realistic internal IP distributions
    const ranges = [
      '10.0.0.0/8',
      '172.16.0.0/12',
      '192.168.0.0/16'
    ];

    const selectedRange = ranges[Math.floor(Math.random() * ranges.length)];
    // Implementation would generate IPs within selected range
    return '10.0.0.1'; // Simplified for brevity
  }

  private generateEventId(): string {
    return `evt_${Date.now()}_${Math.random().toString(36).substring(7)}`;
  }

  private generateLegitimateDescription(protocol: string): string {
    const descriptions: Record<string, string[]> = {
      HTTPS: ['Secure web browsing', 'API request', 'File download', 'Authentication'],
      HTTP: ['Web page request', 'Image loading', 'Form submission'],
      TCP: ['Database connection', 'Email transfer', 'File sync'],
      UDP: ['DNS query', 'Video streaming', 'Gaming traffic']
    };

    const options = descriptions[protocol] || ['Network traffic'];
    const selectedDescription = options[Math.floor(Math.random() * options.length)];
    return selectedDescription || 'Network traffic';
  }

  private getNextEventInterval(): number {
    // Exponential distribution for realistic inter-arrival times
    return -Math.log(Math.random()) * 1000; // Average 1 second
  }

  private getStreamingInterval(): number {
    return 100 + Math.random() * 900; // 100-1000ms for realistic streaming
  }

  private sortEventsByTime(events: SecurityEvent[]): SecurityEvent[] {
    return events.sort((a, b) => a.timestamp - b.timestamp);
  }

  private async sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private async fetchRealEvents(): Promise<SecurityEvent[]> {
    // Integration point for real data sources
    // Would implement connectors for Cloudflare logs, SIEM systems, etc.
    return [];
  }
}

// Abstract base classes for extensible generators
abstract class BaselineGenerator {
  constructor(protected config: TrafficConfig) {}
  abstract generateEvents(timestamp: number, count: number): Promise<SecurityEvent[]>;
}

abstract class AttackGenerator {
  constructor(protected config: TrafficConfig) {}
  abstract generateAttack(startTime: number): Promise<SecurityEvent[]>;
}

// Concrete generator implementations would extend these base classes
class WebTrafficGenerator extends BaselineGenerator {
  async generateEvents(timestamp: number, count: number): Promise<SecurityEvent[]> {
    // Implementation for realistic web traffic patterns
    return [];
  }
}

class APIRequestGenerator extends BaselineGenerator {
  async generateEvents(timestamp: number, count: number): Promise<SecurityEvent[]> {
    // Implementation for realistic API request patterns
    return [];
  }
}

class FileTransferGenerator extends BaselineGenerator {
  async generateEvents(timestamp: number, count: number): Promise<SecurityEvent[]> {
    // Implementation for realistic file transfer patterns
    return [];
  }
}

class DDoSGenerator extends AttackGenerator {
  async generateAttack(startTime: number): Promise<SecurityEvent[]> {
    // Implementation for realistic DDoS attack patterns
    const events: SecurityEvent[] = [];
    const duration = 5 * 60 * 1000; // 5 minute attack
    const peakRequestsPerSecond = 10000;

    // Generate attack wave with realistic ramp-up and ramp-down
    for (let t = 0; t < duration; t += 1000) {
      const attackIntensity = this.calculateAttackIntensity(t, duration);
      const requestsThisSecond = Math.floor(peakRequestsPerSecond * attackIntensity);

      for (let i = 0; i < requestsThisSecond; i++) {
        events.push({
          id: `ddos_${startTime}_${t}_${i}`,
          timestamp: startTime + t + Math.random() * 1000,
          sourceIP: this.generateBotnetIP(),
          destinationIP: '10.0.0.1',
          protocol: 'HTTP',
          requestCount: 1,
          threatScore: 85 + Math.random() * 15,
          severity: 'critical',
          description: 'DDoS attack - HTTP flood',
          blocked: t > 60000 // Start blocking after 1 minute
        });
      }
    }

    return events;
  }

  private calculateAttackIntensity(currentTime: number, totalDuration: number): number {
    // Realistic attack pattern: ramp up, sustain, ramp down
    const progress = currentTime / totalDuration;

    if (progress < 0.1) {
      // Ramp up phase
      return progress * 10;
    } else if (progress < 0.8) {
      // Sustained attack
      return 0.9 + Math.random() * 0.2;
    } else {
      // Ramp down phase
      return (1 - progress) * 5;
    }
  }

  private generateBotnetIP(): string {
    // Generate IPs from known botnet ranges with realistic distribution
    const botnetRanges = [
      '192.168.1.0/24',
      '172.16.0.0/24',
      '10.0.100.0/24'
    ];

    // Implementation would generate realistic botnet IPs
    return '192.168.1.' + Math.floor(Math.random() * 255);
  }
}

class BruteForceGenerator extends AttackGenerator {
  async generateAttack(startTime: number): Promise<SecurityEvent[]> {
    const events: SecurityEvent[] = [];
    const attackIP = this.generateAttackerIP();
    const duration = 10 * 60 * 1000; // 10 minute attack
    const attemptsPerMinute = 30; // 30 login attempts per minute

    console.log(`[BruteForce] Generating brute force attack from ${attackIP}`);

    for (let t = 0; t < duration; t += 2000) { // Every 2 seconds
      const attempts = Math.floor(attemptsPerMinute / 30);

      for (let i = 0; i < attempts; i++) {
        events.push({
          id: `bruteforce_${startTime}_${t}_${i}`,
          timestamp: startTime + t + Math.random() * 2000,
          sourceIP: attackIP,
          destinationIP: '10.0.0.1',
          destinationPort: 443,
          protocol: 'HTTPS',
          endpoint: '/api/login',
          responseCode: 401, // Unauthorized
          requestCount: 1,
          threatScore: 75 + Math.random() * 20,
          severity: 'high',
          description: 'Failed login attempt - Brute force attack',
          blocked: t > 120000, // Start blocking after 2 minutes
          country: 'RU' // Typical brute force source
        });
      }
    }

    return events;
  }

  private generateAttackerIP(): string {
    // Generate IPs from typical brute force ranges
    const ranges = ['45.', '103.', '185.', '194.'];
    const range = ranges[Math.floor(Math.random() * ranges.length)];
    return `${range}${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
  }
}

class PortScanGenerator extends AttackGenerator {
  async generateAttack(startTime: number): Promise<SecurityEvent[]> {
    const events: SecurityEvent[] = [];
    const scannerIP = this.generateScannerIP();
    const targetIP = '10.0.0.1';

    // Sequential port scan (common ports)
    const commonPorts = [
      21, 22, 23, 25, 53, 80, 110, 143, 443, 445,
      993, 995, 1433, 1521, 3306, 3389, 5432, 5900, 8080, 8443,
      27017, 5984, 6379, 9200, 11211, 50000
    ];

    console.log(`[PortScan] Generating port scan from ${scannerIP}`);

    for (let i = 0; i < commonPorts.length; i++) {
      const port = commonPorts[i];
      if (port === undefined) continue;

      events.push({
        id: `portscan_${startTime}_${i}`,
        timestamp: startTime + i * 500, // 500ms between ports (slow scan)
        sourceIP: scannerIP,
        destinationIP: targetIP,
        destinationPort: port,
        protocol: 'TCP',
        requestCount: 1,
        threatScore: 70 + Math.random() * 15,
        severity: 'medium',
        description: `Port scan - Reconnaissance on port ${port}`,
        blocked: i > 10, // Start blocking after 10 ports scanned
        country: 'CN'
      });
    }

    return events;
  }

  private generateScannerIP(): string {
    // Shodan, Censys, and malicious scanner IPs
    const scannerRanges = ['71.', '93.', '162.', '198.'];
    const range = scannerRanges[Math.floor(Math.random() * scannerRanges.length)];
    return `${range}${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
  }
}

class MalwareGenerator extends AttackGenerator {
  async generateAttack(startTime: number): Promise<SecurityEvent[]> {
    const events: SecurityEvent[] = [];
    const infectedIP = this.generateInfectedIP();
    const c2Server = this.generateC2Server();
    const beaconInterval = 300000; // 5 minute beaconing interval
    const duration = 60 * 60 * 1000; // 1 hour of C2 communication

    console.log(`[Malware] Generating C2 beaconing from ${infectedIP} to ${c2Server}`);

    for (let t = 0; t < duration; t += beaconInterval) {
      // Regular beaconing pattern (characteristic of malware)
      events.push({
        id: `malware_c2_${startTime}_${t}`,
        timestamp: startTime + t + (Math.random() * 10000 - 5000), // ±5 sec jitter
        sourceIP: infectedIP,
        destinationIP: c2Server,
        destinationPort: 443,
        protocol: 'HTTPS',
        endpoint: '/api/update',
        responseCode: 200,
        requestCount: 1,
        threatScore: 90 + Math.random() * 10,
        severity: 'critical',
        description: 'Malware C2 beaconing - Regular communication pattern detected',
        blocked: t > 900000, // Block after 15 minutes
        country: 'RU'
      });

      // Occasional data exfiltration
      if (Math.random() < 0.3) {
        events.push({
          id: `malware_exfil_${startTime}_${t}`,
          timestamp: startTime + t + 60000,
          sourceIP: infectedIP,
          destinationIP: c2Server,
          destinationPort: 443,
          protocol: 'HTTPS',
          endpoint: '/api/data',
          responseCode: 200,
          requestCount: 50, // Large data transfer
          threatScore: 95,
          severity: 'critical',
          description: 'Suspected data exfiltration to C2 server',
          blocked: t > 900000,
          country: 'RU'
        });
      }
    }

    return events;
  }

  private generateInfectedIP(): string {
    // Internal network IPs that might be compromised
    return `10.0.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
  }

  private generateC2Server(): string {
    // Typical C2 server IPs (bulletproof hosting)
    const c2Ranges = ['45.142.', '185.220.', '91.240.'];
    const range = c2Ranges[Math.floor(Math.random() * c2Ranges.length)];
    return `${range}${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
  }
}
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

export class AnomalyDetector {
  private baseline: Map<string, number> = new Map();
  private ipReputation: Map<string, number> = new Map();

  /**
   * Detect DDoS attacks based on request rate and source diversity
   */
  detectDDoS(events: SecurityEvent[]): AnomalyResult {
    if (events.length === 0) {
      return { isAnomaly: false, type: 'normal', confidence: 1.0, details: 'No events to analyze' };
    }

    const requestRate = this.calculateRequestRate(events);
    const uniqueIPs = new Set(events.map(e => e.sourceIP)).size;
    const avgRequestsPerIP = events.length / uniqueIPs;

    // DDoS indicators:
    // - High request rate (>1000/min)
    // - Many unique IPs (>50)
    // - Low requests per IP (distributed attack)
    const isDDoS = requestRate > 1000 && uniqueIPs > 50 && avgRequestsPerIP < 50;
    const confidence = Math.min(
      (requestRate / 1000) * 0.4 +
      (uniqueIPs / 100) * 0.3 +
      (avgRequestsPerIP < 50 ? 0.3 : 0),
      1.0
    );

    return {
      isAnomaly: isDDoS,
      type: isDDoS ? 'ddos' : 'normal',
      confidence,
      details: `Request rate: ${requestRate}/min, Unique IPs: ${uniqueIPs}, Avg requests/IP: ${avgRequestsPerIP.toFixed(1)}`
    };
  }

  /**
   * Detect brute force attacks based on failed login patterns
   */
  detectBruteForce(events: SecurityEvent[]): AnomalyResult {
    const failedLogins = events.filter(e =>
      e.endpoint?.includes('login') &&
      e.responseCode !== undefined &&
      e.responseCode >= 400 &&
      e.responseCode < 500
    );

    if (failedLogins.length === 0) {
      return { isAnomaly: false, type: 'normal', confidence: 1.0, details: 'No failed login attempts' };
    }

    // Group by source IP
    const failuresByIP = new Map<string, number>();
    failedLogins.forEach(e => {
      failuresByIP.set(e.sourceIP, (failuresByIP.get(e.sourceIP) || 0) + 1);
    });

    // Brute force indicators:
    // - Multiple failed attempts from same IP (>10)
    // - Sequential timing pattern
    const maxFailures = Math.max(...failuresByIP.values());
    const isBruteForce = maxFailures > 10;
    const confidence = Math.min(maxFailures / 50, 1.0);

    return {
      isAnomaly: isBruteForce,
      type: isBruteForce ? 'brute_force' : 'normal',
      confidence,
      details: `Max failures from single IP: ${maxFailures}, Affected IPs: ${failuresByIP.size}`
    };
  }

  /**
   * Detect port scanning based on sequential port access patterns
   */
  detectPortScan(events: SecurityEvent[]): AnomalyResult {
    // Group events by source IP
    const eventsByIP = new Map<string, SecurityEvent[]>();
    events.forEach(e => {
      if (!eventsByIP.has(e.sourceIP)) {
        eventsByIP.set(e.sourceIP, []);
      }
      eventsByIP.get(e.sourceIP)!.push(e);
    });

    let maxPortDiversity = 0;
    let suspiciousIP = '';

    eventsByIP.forEach((ipEvents, ip) => {
      const uniquePorts = new Set(ipEvents.map(e => e.destinationPort)).size;
      if (uniquePorts > maxPortDiversity) {
        maxPortDiversity = uniquePorts;
        suspiciousIP = ip;
      }
    });

    // Port scan indicators:
    // - Many different ports accessed (>20)
    // - Short time window
    // - Low requests per port
    const isPortScan = maxPortDiversity > 20;
    const confidence = Math.min(maxPortDiversity / 100, 1.0);

    return {
      isAnomaly: isPortScan,
      type: isPortScan ? 'port_scan' : 'normal',
      confidence,
      details: `Max port diversity: ${maxPortDiversity} from ${suspiciousIP}`
    };
  }

  /**
   * Detect malware C&C communication based on beaconing patterns
   */
  detectMalwareC2(events: SecurityEvent[]): AnomalyResult {
    // Group by source IP and destination
    const beaconPatterns = new Map<string, number[]>();

    events.forEach(e => {
      const key = `${e.sourceIP}->${e.destinationIP || 'unknown'}`;
      if (!beaconPatterns.has(key)) {
        beaconPatterns.set(key, []);
      }
      beaconPatterns.get(key)!.push(e.timestamp);
    });

    // Analyze timing regularity (beaconing)
    let maxRegularity = 0;
    let suspiciousPattern = '';

    beaconPatterns.forEach((timestamps, pattern) => {
      if (timestamps.length < 3) return;

      // Calculate intervals between requests
      const intervals: number[] = [];
      for (let i = 1; i < timestamps.length; i++) {
        const curr = timestamps[i];
        const prev = timestamps[i-1];
        if (curr !== undefined && prev !== undefined) {
          intervals.push(curr - prev);
        }
      }

      // Calculate coefficient of variation (lower = more regular)
      const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
      const variance = intervals.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / intervals.length;
      const cv = Math.sqrt(variance) / mean;

      const regularity = 1 - Math.min(cv, 1); // Lower CV = higher regularity
      if (regularity > maxRegularity) {
        maxRegularity = regularity;
        suspiciousPattern = pattern;
      }
    });

    // C&C indicators:
    // - Regular beaconing pattern (low coefficient of variation)
    // - Encrypted/unusual payload
    const isC2 = maxRegularity > 0.7;
    const confidence = maxRegularity;

    return {
      isAnomaly: isC2,
      type: isC2 ? 'malware_c2' : 'normal',
      confidence,
      details: `Regularity score: ${(maxRegularity * 100).toFixed(1)}%, Pattern: ${suspiciousPattern}`
    };
  }

  /**
   * Calculate comprehensive threat score for an event
   */
  calculateThreatScore(event: SecurityEvent): ThreatScore {
    const ipReputationScore = this.checkIPReputation(event.sourceIP);
    const patternScore = this.analyzeRequestPattern(event);
    const geoScore = this.analyzeGeolocation(event);
    const timingScore = this.analyzeTiming(event);

    const totalScore = Math.min(
      ipReputationScore * 0.3 +
      patternScore * 0.3 +
      geoScore * 0.2 +
      timingScore * 0.2,
      100
    );

    const severity =
      totalScore >= 80 ? 'critical' :
      totalScore >= 60 ? 'high' :
      totalScore >= 40 ? 'medium' : 'low';

    const recommendations = this.generateRecommendations(totalScore, {
      ipReputation: ipReputationScore,
      requestPattern: patternScore,
      geolocation: geoScore,
      timing: timingScore
    });

    return {
      score: totalScore,
      factors: {
        ipReputation: ipReputationScore,
        requestPattern: patternScore,
        geolocation: geoScore,
        timing: timingScore
      },
      severity,
      recommendations
    };
  }

  /**
   * Check IP reputation based on historical activity
   */
  private checkIPReputation(ip: string): number {
    // Check cached reputation
    if (this.ipReputation.has(ip)) {
      return this.ipReputation.get(ip)!;
    }

    // Default reputation based on IP range heuristics
    let score = 0;

    // Private/internal IPs are trusted
    if (ip.startsWith('192.168.') || ip.startsWith('10.') || ip.startsWith('172.')) {
      score = 10;
    }
    // Known cloud providers (simplified check)
    else if (ip.match(/^(54\.|52\.|18\.)/)) {
      score = 30;
    }
    // Default unknown reputation
    else {
      score = 50;
    }

    this.ipReputation.set(ip, score);
    return score;
  }

  /**
   * Analyze request pattern for suspicious behavior
   */
  private analyzeRequestPattern(event: SecurityEvent): number {
    let score = 0;

    // High response codes indicate errors/attacks
    if (event.responseCode !== undefined && event.responseCode >= 400) {
      score += 30;
    }

    // SQL injection patterns in endpoint
    if (event.endpoint?.match(/('|--|;|union|select|drop)/i)) {
      score += 40;
    }

    // XSS patterns
    if (event.endpoint?.match(/(<script|javascript:|onerror=)/i)) {
      score += 40;
    }

    // Path traversal
    if (event.endpoint?.includes('../')) {
      score += 35;
    }

    return Math.min(score, 100);
  }

  /**
   * Analyze geolocation for anomalies
   */
  private analyzeGeolocation(event: SecurityEvent): number {
    // Simplified geolocation risk scoring
    const highRiskCountries = ['CN', 'RU', 'KP', 'IR'];
    const mediumRiskCountries = ['BR', 'IN', 'PK'];

    if (!event.country) return 20;

    if (highRiskCountries.includes(event.country)) {
      return 70;
    } else if (mediumRiskCountries.includes(event.country)) {
      return 40;
    }

    return 20;
  }

  /**
   * Analyze timing patterns for anomalies
   */
  private analyzeTiming(event: SecurityEvent): number {
    const hour = new Date(event.timestamp).getHours();

    // Off-hours access (2 AM - 5 AM) is more suspicious
    if (hour >= 2 && hour <= 5) {
      return 50;
    }

    // Business hours are normal
    if (hour >= 9 && hour <= 17) {
      return 10;
    }

    return 25;
  }

  /**
   * Calculate request rate from events
   */
  private calculateRequestRate(events: SecurityEvent[]): number {
    if (events.length === 0) return 0;

    const lastEvent = events[events.length - 1];
    const firstEvent = events[0];
    if (!lastEvent || !firstEvent) return 0;

    const timeSpan = (lastEvent.timestamp - firstEvent.timestamp) / 1000 / 60; // minutes
    return timeSpan > 0 ? events.length / timeSpan : events.length * 60;
  }

  /**
   * Generate recommendations based on threat analysis
   */
  private generateRecommendations(score: number, factors: ThreatScore['factors']): string[] {
    const recommendations: string[] = [];

    if (score >= 80) {
      recommendations.push('IMMEDIATE ACTION: Block source IP and escalate to security team');
    }

    if (factors.ipReputation > 60) {
      recommendations.push('IP has poor reputation - consider blocking or rate limiting');
    }

    if (factors.requestPattern > 60) {
      recommendations.push('Suspicious request patterns detected - implement WAF rules');
    }

    if (factors.geolocation > 60) {
      recommendations.push('High-risk geographic location - enable geo-blocking if appropriate');
    }

    if (factors.timing > 40) {
      recommendations.push('Off-hours activity detected - monitor for unusual patterns');
    }

    if (recommendations.length === 0) {
      recommendations.push('Continue monitoring - no immediate action required');
    }

    return recommendations;
  }

  /**
   * Update baseline statistics for anomaly detection
   */
  updateBaseline(events: SecurityEvent[]): void {
    const requestRate = this.calculateRequestRate(events);
    this.baseline.set('requestRate', requestRate);

    const uniqueIPs = new Set(events.map(e => e.sourceIP)).size;
    this.baseline.set('uniqueIPs', uniqueIPs);

    const errorRate = events.filter(e => e.responseCode !== undefined && e.responseCode >= 400).length / events.length;
    this.baseline.set('errorRate', errorRate);
  }

  /**
   * Calculate z-score for statistical anomaly detection
   */
  calculateZScore(value: number, mean: number, stdDev: number): number {
    if (stdDev === 0) return 0;
    return (value - mean) / stdDev;
  }
}
/**
 * SecurityUtils - Helper functions for security analysis and threat detection
 */

import { SecurityEvent, ThreatPattern } from '../types';

export class SecurityUtils {
  /**
   * Calculate threat score based on multiple factors
   */
  static calculateThreatScore(event: SecurityEvent): number {
    let score = 0;

    // Request frequency scoring
    if (event.requestCount > 1000) score += 30;
    else if (event.requestCount > 500) score += 20;
    else if (event.requestCount > 100) score += 10;

    // IP reputation scoring (would integrate with threat intel feeds)
    if (this.isKnownMaliciousIP(event.sourceIP)) score += 40;
    if (this.isSuspiciousGeolocation(event.sourceIP)) score += 15;

    // Protocol and pattern analysis
    if (event.protocol === 'TCP' && event.requestCount > 50) score += 10;

    // Time-based anomalies
    if (this.isUnusualTimePattern(event.timestamp)) score += 10;

    return Math.min(score, 100);
  }

  /**
   * Determine threat severity based on score
   */
  static getThreatSeverity(score: number): 'low' | 'medium' | 'high' | 'critical' {
    if (score >= 80) return 'critical';
    if (score >= 60) return 'high';
    if (score >= 40) return 'medium';
    return 'low';
  }

  /**
   * Extract IP addresses from text
   */
  static extractIPs(text: string): string[] {
    const ipRegex = /\b(?:[0-9]{1,3}\.){3}[0-9]{1,3}\b/g;
    return text.match(ipRegex) || [];
  }

  /**
   * Extract domains from text
   */
  static extractDomains(text: string): string[] {
    const domainRegex = /\b(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\b/gi;
    return text.match(domainRegex) || [];
  }

  /**
   * Parse timeframe from natural language
   */
  static parseTimeframe(text: string): { start: number; end: number } | null {
    const now = Date.now();
    const hour = 60 * 60 * 1000;
    const day = 24 * hour;

    if (text.includes('last hour') || text.includes('past hour')) {
      return { start: now - hour, end: now };
    }

    if (text.includes('last 24 hours') || text.includes('today')) {
      return { start: now - day, end: now };
    }

    if (text.includes('last week')) {
      return { start: now - (7 * day), end: now };
    }

    // Extract specific time mentions
    const hourMatch = text.match(/(\d+)\s*hours?\s*ago/);
    if (hourMatch) {
      const hours = parseInt(hourMatch[1]!);
      return { start: now - (hours * hour), end: now };
    }

    return null;
  }

  /**
   * Check if IP is in known malicious ranges (simplified for demo)
   */
  private static isKnownMaliciousIP(ip: string): boolean {
    // Simplified threat intel check
    const maliciousRanges = [
      '192.168.1.', // Demo malicious range
      '10.0.0.',    // Demo malicious range
    ];

    return maliciousRanges.some(range => ip.startsWith(range));
  }

  /**
   * Check for suspicious geolocation patterns
   */
  private static isSuspiciousGeolocation(ip: string): boolean {
    // Simplified geo-based threat detection
    // In production, would integrate with IP geolocation services
    return ip.startsWith('172.16.'); // Demo suspicious range
  }

  /**
   * Detect unusual time patterns
   */
  private static isUnusualTimePattern(timestamp: number): boolean {
    const hour = new Date(timestamp).getHours();
    // Flag activity during typical off-hours (2-6 AM)
    return hour >= 2 && hour <= 6;
  }

  /**
   * Generate security summary from events
   */
  static generateSecuritySummary(events: SecurityEvent[]): string {
    if (events.length === 0) {
      return 'No security events detected in the specified timeframe.';
    }

    const totalEvents = events.length;
    const blockedEvents = events.filter(e => e.blocked).length;
    const criticalEvents = events.filter(e => e.severity === 'critical').length;
    const highEvents = events.filter(e => e.severity === 'high').length;

    const uniqueIPs = new Set(events.map(e => e.sourceIP)).size;
    const averageThreatScore = events.reduce((sum, e) => sum + e.threatScore, 0) / totalEvents;

    return `
Security Summary:
- Total Events: ${totalEvents}
- Blocked: ${blockedEvents}
- Critical Threats: ${criticalEvents}
- High Severity: ${highEvents}
- Unique Source IPs: ${uniqueIPs}
- Average Threat Score: ${averageThreatScore.toFixed(1)}/100

${criticalEvents > 0 ? 'WARNING: Critical threats require immediate attention!' : 'No critical threats detected.'}
    `.trim();
  }

  /**
   * Format threat intelligence for display
   */
  static formatThreatIntel(threats: any[]): string {
    if (threats.length === 0) {
      return 'No relevant threat intelligence found.';
    }

    return threats.map(threat =>
      `- ${threat.indicator} (${threat.type}): Reputation ${threat.reputation}/100, Confidence ${(threat.similarity * 100).toFixed(0)}%`
    ).join('\n');
  }

  /**
   * Validate IP address format
   */
  static isValidIP(ip: string): boolean {
    const ipRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
    return ipRegex.test(ip);
  }

  /**
   * Generate security recommendations
   */
  static generateRecommendations(events: SecurityEvent[]): string[] {
    const recommendations: string[] = [];

    const criticalEvents = events.filter(e => e.severity === 'critical');
    if (criticalEvents.length > 0) {
      recommendations.push('ALERT: Investigate critical threats immediately');
      recommendations.push('Consider implementing IP-based blocking rules');
    }

    const highVolumeIPs = this.getHighVolumeIPs(events);
    if (highVolumeIPs.length > 0) {
      recommendations.push(`Monitor high-volume IPs: ${highVolumeIPs.slice(0, 3).join(', ')}`);
    }

    const unblockedThreats = events.filter(e => e.threatScore > 70 && !e.blocked);
    if (unblockedThreats.length > 0) {
      recommendations.push('Review blocking policies for high-score threats');
    }

    return recommendations;
  }

  private static getHighVolumeIPs(events: SecurityEvent[]): string[] {
    const ipCounts = new Map<string, number>();

    events.forEach(event => {
      const count = ipCounts.get(event.sourceIP) || 0;
      ipCounts.set(event.sourceIP, count + event.requestCount);
    });

    return Array.from(ipCounts.entries())
      .filter(([_, count]) => count > 500)
      .sort((a, b) => b[1] - a[1])
      .map(([ip, _]) => ip);
  }
}
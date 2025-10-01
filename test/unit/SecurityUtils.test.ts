/**
 * Unit tests for SecurityUtils functions
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { SecurityUtils } from '../../src/agent/SecurityUtils';
import { SecurityEvent } from '../../src/types';

describe('SecurityUtils', () => {
  describe('calculateThreatScore', () => {
    it('should assign high scores to high request volumes', () => {
      const event: SecurityEvent = {
        id: 'test-1',
        timestamp: Date.now(),
        sourceIP: '192.168.1.100',
        protocol: 'HTTP',
        requestCount: 1500,
        threatScore: 0,
        severity: 'low',
        description: 'High volume requests',
        blocked: false
      };

      const score = SecurityUtils.calculateThreatScore(event);
      expect(score).toBeGreaterThan(30); // Should get high volume bonus
    });

    it('should assign higher scores to known malicious IPs', () => {
      const maliciousEvent: SecurityEvent = {
        id: 'test-2',
        timestamp: Date.now(),
        sourceIP: '192.168.1.50', // Known malicious range in demo
        protocol: 'HTTP',
        requestCount: 100,
        threatScore: 0,
        severity: 'low',
        description: 'Malicious IP activity',
        blocked: false
      };

      const cleanEvent: SecurityEvent = {
        ...maliciousEvent,
        sourceIP: '8.8.8.8' // Clean IP
      };

      const maliciousScore = SecurityUtils.calculateThreatScore(maliciousEvent);
      const cleanScore = SecurityUtils.calculateThreatScore(cleanEvent);

      expect(maliciousScore).toBeGreaterThan(cleanScore);
    });

    it('should cap scores at 100', () => {
      const extremeEvent: SecurityEvent = {
        id: 'test-3',
        timestamp: Date.now() - (3 * 60 * 60 * 1000), // 3 AM
        sourceIP: '192.168.1.200', // Malicious range
        protocol: 'TCP',
        requestCount: 5000, // Very high
        threatScore: 0,
        severity: 'low',
        description: 'Extreme threat',
        blocked: false
      };

      const score = SecurityUtils.calculateThreatScore(extremeEvent);
      expect(score).toBeLessThanOrEqual(100);
    });
  });

  describe('getThreatSeverity', () => {
    it('should correctly classify threat severities', () => {
      expect(SecurityUtils.getThreatSeverity(85)).toBe('critical');
      expect(SecurityUtils.getThreatSeverity(70)).toBe('high');
      expect(SecurityUtils.getThreatSeverity(50)).toBe('medium');
      expect(SecurityUtils.getThreatSeverity(30)).toBe('low');
    });

    it('should handle edge cases', () => {
      expect(SecurityUtils.getThreatSeverity(80)).toBe('critical');
      expect(SecurityUtils.getThreatSeverity(60)).toBe('high');
      expect(SecurityUtils.getThreatSeverity(40)).toBe('medium');
      expect(SecurityUtils.getThreatSeverity(0)).toBe('low');
    });
  });

  describe('extractIPs', () => {
    it('should extract valid IP addresses from text', () => {
      const text = 'Suspicious activity from 192.168.1.100 and 10.0.0.5 detected';
      const ips = SecurityUtils.extractIPs(text);

      expect(ips).toEqual(['192.168.1.100', '10.0.0.5']);
    });

    it('should return empty array when no IPs found', () => {
      const text = 'No IP addresses in this text';
      const ips = SecurityUtils.extractIPs(text);

      expect(ips).toEqual([]);
    });

    it('should not match invalid IP addresses', () => {
      const text = 'Invalid IPs: 999.999.999.999 and 192.168.1';
      const ips = SecurityUtils.extractIPs(text);

      expect(ips).toEqual([]); // regex should reject invalid ranges
    });
  });

  describe('extractDomains', () => {
    it('should extract valid domains from text', () => {
      const text = 'Connections to malware.example.com and phishing.test.org detected';
      const domains = SecurityUtils.extractDomains(text);

      expect(domains).toContain('malware.example.com');
      expect(domains).toContain('phishing.test.org');
    });

    it('should handle mixed case domains', () => {
      const text = 'Domain EXAMPLE.COM and Example.net found';
      const domains = SecurityUtils.extractDomains(text);

      expect(domains.length).toBeGreaterThan(0);
    });
  });

  describe('parseTimeframe', () => {
    beforeEach(() => {
      // Mock Date.now for consistent testing
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2024-01-01T12:00:00Z'));
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('should parse "last hour" correctly', () => {
      const timeframe = SecurityUtils.parseTimeframe('show threats from last hour');

      expect(timeframe).toBeTruthy();
      expect(timeframe!.end - timeframe!.start).toBe(60 * 60 * 1000); // 1 hour
    });

    it('should parse "today" correctly', () => {
      const timeframe = SecurityUtils.parseTimeframe('what happened today');

      expect(timeframe).toBeTruthy();
      expect(timeframe!.end - timeframe!.start).toBe(24 * 60 * 60 * 1000); // 24 hours
    });

    it('should parse specific hour mentions', () => {
      const timeframe = SecurityUtils.parseTimeframe('threats from 3 hours ago');

      expect(timeframe).toBeTruthy();
      expect(timeframe!.end - timeframe!.start).toBe(3 * 60 * 60 * 1000); // 3 hours
    });

    it('should return null for unrecognized timeframes', () => {
      const timeframe = SecurityUtils.parseTimeframe('some random text');

      expect(timeframe).toBeNull();
    });
  });

  describe('generateSecuritySummary', () => {
    const sampleEvents: SecurityEvent[] = [
      {
        id: 'event-1',
        timestamp: Date.now(),
        sourceIP: '192.168.1.100',
        protocol: 'HTTP',
        requestCount: 1000,
        threatScore: 85,
        severity: 'critical',
        description: 'DDoS attack',
        blocked: true
      },
      {
        id: 'event-2',
        timestamp: Date.now(),
        sourceIP: '192.168.1.101',
        protocol: 'HTTPS',
        requestCount: 500,
        threatScore: 65,
        severity: 'high',
        description: 'Suspicious scanning',
        blocked: false
      },
      {
        id: 'event-3',
        timestamp: Date.now(),
        sourceIP: '10.0.0.1',
        protocol: 'TCP',
        requestCount: 100,
        threatScore: 25,
        severity: 'low',
        description: 'Normal traffic',
        blocked: false
      }
    ];

    it('should generate comprehensive security summary', () => {
      const summary = SecurityUtils.generateSecuritySummary(sampleEvents);

      expect(summary).toContain('Total Events: 3');
      expect(summary).toContain('Blocked: 1');
      expect(summary).toContain('Critical Threats: 1');
      expect(summary).toContain('High Severity: 1');
      expect(summary).toContain('Unique Source IPs: 3');
      expect(summary).toContain('Average Threat Score: 58.3');
    });

    it('should handle empty events array', () => {
      const summary = SecurityUtils.generateSecuritySummary([]);

      expect(summary).toContain('No security events detected');
    });

    it('should show warning for critical threats', () => {
      const summary = SecurityUtils.generateSecuritySummary(sampleEvents);

      expect(summary).toContain('WARNING: Critical threats require immediate attention!');
    });

    it('should show all clear when no critical threats', () => {
      const safeEvents = sampleEvents.filter(e => e.severity !== 'critical');
      const summary = SecurityUtils.generateSecuritySummary(safeEvents);

      expect(summary).toContain('No critical threats detected.');
    });
  });

  describe('isValidIP', () => {
    it('should validate correct IP addresses', () => {
      expect(SecurityUtils.isValidIP('192.168.1.1')).toBe(true);
      expect(SecurityUtils.isValidIP('10.0.0.1')).toBe(true);
      expect(SecurityUtils.isValidIP('172.16.0.1')).toBe(true);
      expect(SecurityUtils.isValidIP('8.8.8.8')).toBe(true);
    });

    it('should reject invalid IP addresses', () => {
      expect(SecurityUtils.isValidIP('256.1.1.1')).toBe(false);
      expect(SecurityUtils.isValidIP('192.168.1')).toBe(false);
      expect(SecurityUtils.isValidIP('not.an.ip.address')).toBe(false);
      expect(SecurityUtils.isValidIP('')).toBe(false);
    });
  });

  describe('generateRecommendations', () => {
    it('should recommend investigation for critical threats', () => {
      const events: SecurityEvent[] = [{
        id: 'critical-event',
        timestamp: Date.now(),
        sourceIP: '192.168.1.100',
        protocol: 'HTTP',
        requestCount: 2000,
        threatScore: 95,
        severity: 'critical',
        description: 'Critical threat detected',
        blocked: false
      }];

      const recommendations = SecurityUtils.generateRecommendations(events);

      expect(recommendations).toContain('ALERT: Investigate critical threats immediately');
      expect(recommendations).toContain('Consider implementing IP-based blocking rules');
    });

    it('should identify high-volume IPs', () => {
      const events: SecurityEvent[] = [{
        id: 'high-volume',
        timestamp: Date.now(),
        sourceIP: '192.168.1.100',
        protocol: 'HTTP',
        requestCount: 1000,
        threatScore: 50,
        severity: 'medium',
        description: 'High volume traffic',
        blocked: false
      }];

      const recommendations = SecurityUtils.generateRecommendations(events);
      const hasVolumeRecommendation = recommendations.some(r =>
        r.includes('Monitor high-volume IPs') && r.includes('192.168.1.100')
      );

      expect(hasVolumeRecommendation).toBe(true);
    });

    it('should recommend policy review for unblocked high-score threats', () => {
      const events: SecurityEvent[] = [{
        id: 'unblocked-threat',
        timestamp: Date.now(),
        sourceIP: '192.168.1.100',
        protocol: 'HTTP',
        requestCount: 500,
        threatScore: 80,
        severity: 'high',
        description: 'High score unblocked threat',
        blocked: false
      }];

      const recommendations = SecurityUtils.generateRecommendations(events);

      expect(recommendations).toContain('Review blocking policies for high-score threats');
    });
  });
});
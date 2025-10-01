import { SecurityQuery } from '../types';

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

export class QueryParser {
  private ipRegex = /\b(?:\d{1,3}\.){3}\d{1,3}\b/g;
  private domainRegex = /\b(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}\b/gi;

  /**
   * Parse natural language security query into structured command
   */
  parse(query: string): ParsedCommand {
    const lowerQuery = query.toLowerCase();

    // Detect action intent
    const action = this.detectAction(lowerQuery);

    // Extract entities
    const entities = this.extractEntities(query, lowerQuery);

    // Calculate confidence based on entity extraction and action clarity
    const confidence = this.calculateConfidence(action, entities, lowerQuery);

    return {
      action,
      entities,
      originalQuery: query,
      confidence
    };
  }

  /**
   * Detect the primary action/intent from the query
   */
  private detectAction(query: string): ParsedCommand['action'] {
    // Lookup patterns
    if (query.match(/\b(check|lookup|search for|find|who is)\b/)) {
      return 'lookup';
    }

    // Status patterns
    if (query.match(/\b(status|health|show|list|what|current)\b/) &&
        query.match(/\b(threat|attack|alert|event)\b/)) {
      return 'status';
    }

    // Investigate patterns
    if (query.match(/\b(investigate|analyze|examine|deep dive|tell me about|details)\b/)) {
      return 'investigate';
    }

    // Block patterns
    if (query.match(/\b(block|ban|blacklist|deny|stop)\b/)) {
      return 'block';
    }

    // Analyze patterns
    if (query.match(/\b(analyze|assessment|evaluate|review)\b/)) {
      return 'analyze';
    }

    // Show patterns
    if (query.match(/\b(show|display|view|get)\b/)) {
      return 'show';
    }

    // Default to lookup for search-like queries
    return 'lookup';
  }

  /**
   * Extract entities (IPs, domains, timeframes, etc.) from query
   */
  private extractEntities(query: string, lowerQuery: string): ParsedCommand['entities'] {
    const entities: ParsedCommand['entities'] = {};

    // Extract IP addresses
    const ips = query.match(this.ipRegex);
    if (ips) {
      entities.ips = [...new Set(ips)]; // Remove duplicates
    }

    // Extract domains
    const domains = query.match(this.domainRegex);
    if (domains) {
      // Filter out common false positives
      entities.domains = [...new Set(domains)].filter(d =>
        !d.match(/\b(example\.com|test\.com|localhost)\b/)
      );
    }

    // Extract timeframe
    const timeframe = this.extractTimeframe(lowerQuery);
    if (timeframe) {
      entities.timeframe = timeframe;
    }

    // Extract threat types
    const threatTypes = this.extractThreatTypes(lowerQuery);
    if (threatTypes.length > 0) {
      entities.threatTypes = threatTypes;
    }

    // Extract severity levels
    const severity = this.extractSeverity(lowerQuery);
    if (severity.length > 0) {
      entities.severity = severity;
    }

    return entities;
  }

  /**
   * Extract timeframe from natural language
   */
  private extractTimeframe(query: string): { start: number; end: number } | null {
    const now = Date.now();

    // Last N minutes
    const minutesMatch = query.match(/last\s+(\d+)\s+minutes?/);
    if (minutesMatch && minutesMatch[1]) {
      const minutes = parseInt(minutesMatch[1]);
      return { start: now - minutes * 60 * 1000, end: now };
    }

    // Last N hours
    const hoursMatch = query.match(/last\s+(\d+)\s+hours?/);
    if (hoursMatch && hoursMatch[1]) {
      const hours = parseInt(hoursMatch[1]);
      return { start: now - hours * 60 * 60 * 1000, end: now };
    }

    // Last N days
    const daysMatch = query.match(/last\s+(\d+)\s+days?/);
    if (daysMatch && daysMatch[1]) {
      const days = parseInt(daysMatch[1]);
      return { start: now - days * 24 * 60 * 60 * 1000, end: now };
    }

    // Today
    if (query.includes('today')) {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      return { start: startOfDay.getTime(), end: now };
    }

    // Yesterday
    if (query.includes('yesterday')) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      yesterday.setHours(0, 0, 0, 0);
      const endOfYesterday = new Date(yesterday);
      endOfYesterday.setHours(23, 59, 59, 999);
      return { start: yesterday.getTime(), end: endOfYesterday.getTime() };
    }

    // This week
    if (query.match(/this\s+week/)) {
      const startOfWeek = new Date();
      startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
      startOfWeek.setHours(0, 0, 0, 0);
      return { start: startOfWeek.getTime(), end: now };
    }

    return null;
  }

  /**
   * Extract threat types mentioned in query
   */
  private extractThreatTypes(query: string): string[] {
    const types: string[] = [];

    if (query.match(/\b(ddos|denial.of.service|distributed.attack)\b/)) {
      types.push('ddos');
    }

    if (query.match(/\b(brute.?force|password.attack|login.attack)\b/)) {
      types.push('bruteforce');
    }

    if (query.match(/\b(malware|virus|trojan|c2|command.and.control)\b/)) {
      types.push('malware');
    }

    if (query.match(/\b(scan|scanning|port.scan|reconnaissance)\b/)) {
      types.push('scanning');
    }

    if (query.match(/\b(anomaly|anomalies|unusual|suspicious)\b/)) {
      types.push('anomaly');
    }

    if (query.match(/\b(sql.injection|xss|cross.site.scripting|injection)\b/)) {
      types.push('injection');
    }

    return types;
  }

  /**
   * Extract severity levels from query
   */
  private extractSeverity(query: string): string[] {
    const levels: string[] = [];

    if (query.includes('critical')) {
      levels.push('critical');
    }

    if (query.includes('high')) {
      levels.push('high');
    }

    if (query.includes('medium') || query.includes('moderate')) {
      levels.push('medium');
    }

    if (query.includes('low')) {
      levels.push('low');
    }

    return levels;
  }

  /**
   * Calculate confidence score for the parsed query
   */
  private calculateConfidence(
    action: ParsedCommand['action'],
    entities: ParsedCommand['entities'],
    query: string
  ): number {
    let confidence = 0.5; // Base confidence

    // Boost confidence if we found specific entities
    if (entities.ips && entities.ips.length > 0) {
      confidence += 0.2;
    }

    if (entities.domains && entities.domains.length > 0) {
      confidence += 0.15;
    }

    if (entities.timeframe) {
      confidence += 0.1;
    }

    if (entities.threatTypes && entities.threatTypes.length > 0) {
      confidence += 0.15;
    }

    if (entities.severity && entities.severity.length > 0) {
      confidence += 0.1;
    }

    // Reduce confidence for very short or vague queries
    if (query.split(' ').length < 3) {
      confidence -= 0.2;
    }

    // Ensure confidence is between 0 and 1
    return Math.max(0, Math.min(1, confidence));
  }

  /**
   * Generate examples of supported queries
   */
  static getExamples(): string[] {
    return [
      // Lookup queries
      'Check IP 192.168.1.100',
      'Lookup domain malicious-site.com',
      'Search for threats from 10.0.0.5',

      // Status queries
      'Show all threats from last hour',
      'What critical alerts do we have today?',
      'List high severity events from yesterday',

      // Investigate queries
      'Investigate suspicious activity from 172.16.0.50',
      'Tell me about DDoS attacks this week',
      'Analyze brute force attempts today',

      // Block queries
      'Block IP 203.0.113.50',
      'Ban all traffic from malware-c2.com',

      // Analyze queries
      'Analyze security events from last 24 hours',
      'Assess threat level for the past week',

      // Timeframe examples
      'Show threats from last 30 minutes',
      'Display attacks from last 6 hours',
      'List incidents from last 7 days',

      // Combined examples
      'Show critical DDoS threats from last hour',
      'Investigate port scanning activity today',
      'Find all high severity brute force attacks this week'
    ];
  }
}
export class SecurityUtils {
    static calculateThreatScore(event) {
        let score = 0;
        if (event.requestCount > 1000)
            score += 30;
        else if (event.requestCount > 500)
            score += 20;
        else if (event.requestCount > 100)
            score += 10;
        if (this.isKnownMaliciousIP(event.sourceIP))
            score += 40;
        if (this.isSuspiciousGeolocation(event.sourceIP))
            score += 15;
        if (event.protocol === 'TCP' && event.requestCount > 50)
            score += 10;
        if (this.isUnusualTimePattern(event.timestamp))
            score += 10;
        return Math.min(score, 100);
    }
    static getThreatSeverity(score) {
        if (score >= 80)
            return 'critical';
        if (score >= 60)
            return 'high';
        if (score >= 40)
            return 'medium';
        return 'low';
    }
    static extractIPs(text) {
        const ipRegex = /\b(?:[0-9]{1,3}\.){3}[0-9]{1,3}\b/g;
        return text.match(ipRegex) || [];
    }
    static extractDomains(text) {
        const domainRegex = /\b(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\b/gi;
        return text.match(domainRegex) || [];
    }
    static parseTimeframe(text) {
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
        const hourMatch = text.match(/(\d+)\s*hours?\s*ago/);
        if (hourMatch) {
            const hours = parseInt(hourMatch[1]);
            return { start: now - (hours * hour), end: now };
        }
        return null;
    }
    static isKnownMaliciousIP(ip) {
        const maliciousRanges = [
            '192.168.1.',
            '10.0.0.',
        ];
        return maliciousRanges.some(range => ip.startsWith(range));
    }
    static isSuspiciousGeolocation(ip) {
        return ip.startsWith('172.16.');
    }
    static isUnusualTimePattern(timestamp) {
        const hour = new Date(timestamp).getHours();
        return hour >= 2 && hour <= 6;
    }
    static generateSecuritySummary(events) {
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
    static formatThreatIntel(threats) {
        if (threats.length === 0) {
            return 'No relevant threat intelligence found.';
        }
        return threats.map(threat => `- ${threat.indicator} (${threat.type}): Reputation ${threat.reputation}/100, Confidence ${(threat.similarity * 100).toFixed(0)}%`).join('\n');
    }
    static isValidIP(ip) {
        const ipRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
        return ipRegex.test(ip);
    }
    static generateRecommendations(events) {
        const recommendations = [];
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
    static getHighVolumeIPs(events) {
        const ipCounts = new Map();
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
//# sourceMappingURL=SecurityUtils.js.map
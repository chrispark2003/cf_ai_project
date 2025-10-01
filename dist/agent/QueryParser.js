export class QueryParser {
    ipRegex = /\b(?:\d{1,3}\.){3}\d{1,3}\b/g;
    domainRegex = /\b(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}\b/gi;
    parse(query) {
        const lowerQuery = query.toLowerCase();
        const action = this.detectAction(lowerQuery);
        const entities = this.extractEntities(query, lowerQuery);
        const confidence = this.calculateConfidence(action, entities, lowerQuery);
        return {
            action,
            entities,
            originalQuery: query,
            confidence
        };
    }
    detectAction(query) {
        if (query.match(/\b(check|lookup|search for|find|who is)\b/)) {
            return 'lookup';
        }
        if (query.match(/\b(status|health|show|list|what|current)\b/) &&
            query.match(/\b(threat|attack|alert|event)\b/)) {
            return 'status';
        }
        if (query.match(/\b(investigate|analyze|examine|deep dive|tell me about|details)\b/)) {
            return 'investigate';
        }
        if (query.match(/\b(block|ban|blacklist|deny|stop)\b/)) {
            return 'block';
        }
        if (query.match(/\b(analyze|assessment|evaluate|review)\b/)) {
            return 'analyze';
        }
        if (query.match(/\b(show|display|view|get)\b/)) {
            return 'show';
        }
        return 'lookup';
    }
    extractEntities(query, lowerQuery) {
        const entities = {};
        const ips = query.match(this.ipRegex);
        if (ips) {
            entities.ips = [...new Set(ips)];
        }
        const domains = query.match(this.domainRegex);
        if (domains) {
            entities.domains = [...new Set(domains)].filter(d => !d.match(/\b(example\.com|test\.com|localhost)\b/));
        }
        const timeframe = this.extractTimeframe(lowerQuery);
        if (timeframe) {
            entities.timeframe = timeframe;
        }
        const threatTypes = this.extractThreatTypes(lowerQuery);
        if (threatTypes.length > 0) {
            entities.threatTypes = threatTypes;
        }
        const severity = this.extractSeverity(lowerQuery);
        if (severity.length > 0) {
            entities.severity = severity;
        }
        return entities;
    }
    extractTimeframe(query) {
        const now = Date.now();
        const minutesMatch = query.match(/last\s+(\d+)\s+minutes?/);
        if (minutesMatch && minutesMatch[1]) {
            const minutes = parseInt(minutesMatch[1]);
            return { start: now - minutes * 60 * 1000, end: now };
        }
        const hoursMatch = query.match(/last\s+(\d+)\s+hours?/);
        if (hoursMatch && hoursMatch[1]) {
            const hours = parseInt(hoursMatch[1]);
            return { start: now - hours * 60 * 60 * 1000, end: now };
        }
        const daysMatch = query.match(/last\s+(\d+)\s+days?/);
        if (daysMatch && daysMatch[1]) {
            const days = parseInt(daysMatch[1]);
            return { start: now - days * 24 * 60 * 60 * 1000, end: now };
        }
        if (query.includes('today')) {
            const startOfDay = new Date();
            startOfDay.setHours(0, 0, 0, 0);
            return { start: startOfDay.getTime(), end: now };
        }
        if (query.includes('yesterday')) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            yesterday.setHours(0, 0, 0, 0);
            const endOfYesterday = new Date(yesterday);
            endOfYesterday.setHours(23, 59, 59, 999);
            return { start: yesterday.getTime(), end: endOfYesterday.getTime() };
        }
        if (query.match(/this\s+week/)) {
            const startOfWeek = new Date();
            startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
            startOfWeek.setHours(0, 0, 0, 0);
            return { start: startOfWeek.getTime(), end: now };
        }
        return null;
    }
    extractThreatTypes(query) {
        const types = [];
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
    extractSeverity(query) {
        const levels = [];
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
    calculateConfidence(action, entities, query) {
        let confidence = 0.5;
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
        if (query.split(' ').length < 3) {
            confidence -= 0.2;
        }
        return Math.max(0, Math.min(1, confidence));
    }
    static getExamples() {
        return [
            'Check IP 192.168.1.100',
            'Lookup domain malicious-site.com',
            'Search for threats from 10.0.0.5',
            'Show all threats from last hour',
            'What critical alerts do we have today?',
            'List high severity events from yesterday',
            'Investigate suspicious activity from 172.16.0.50',
            'Tell me about DDoS attacks this week',
            'Analyze brute force attempts today',
            'Block IP 203.0.113.50',
            'Ban all traffic from malware-c2.com',
            'Analyze security events from last 24 hours',
            'Assess threat level for the past week',
            'Show threats from last 30 minutes',
            'Display attacks from last 6 hours',
            'List incidents from last 7 days',
            'Show critical DDoS threats from last hour',
            'Investigate port scanning activity today',
            'Find all high severity brute force attacks this week'
        ];
    }
}
//# sourceMappingURL=QueryParser.js.map
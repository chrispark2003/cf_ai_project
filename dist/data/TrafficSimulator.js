export class TrafficSimulator {
    config;
    baselineGenerators;
    attackGenerators;
    randomSeed;
    constructor(config, seed) {
        this.config = config;
        this.randomSeed = seed || Date.now();
        this.initializeGenerators();
    }
    async generateTrafficWindow(startTime, durationMs) {
        const events = [];
        let currentTime = startTime;
        const endTime = startTime + durationMs;
        while (currentTime < endTime) {
            const eventRate = this.calculateEventRate(currentTime);
            const baselineEvents = await this.generateBaselineTraffic(currentTime, eventRate);
            events.push(...baselineEvents);
            const attackEvents = await this.maybeGenerateAttacks(currentTime);
            events.push(...attackEvents);
            currentTime += this.getNextEventInterval();
        }
        return this.sortEventsByTime(events);
    }
    async *streamEvents() {
        while (true) {
            const now = Date.now();
            const eventRate = this.calculateEventRate(now);
            if (this.config.realDataSource?.enabled) {
                const realEvents = await this.fetchRealEvents();
                for (const event of realEvents) {
                    yield event;
                }
            }
            const simulatedEvents = await this.generateBaselineTraffic(now, eventRate);
            for (const event of simulatedEvents) {
                yield event;
            }
            const attackEvents = await this.maybeGenerateAttacks(now);
            for (const event of attackEvents) {
                yield event;
            }
            await this.sleep(this.getStreamingInterval());
        }
    }
    calculateEventRate(timestamp) {
        const date = new Date(timestamp);
        const hour = date.getHours();
        const dayOfWeek = date.getDay();
        let rate = this.config.baselineEventsPerSecond;
        if (hour >= 9 && hour <= 17) {
            rate *= this.config.businessHourMultiplier;
        }
        if (dayOfWeek === 0 || dayOfWeek === 6) {
            rate *= this.config.weekendReduction;
        }
        const circadianMultiplier = 0.5 + 0.5 * Math.sin(((hour - 6) / 24) * 2 * Math.PI);
        rate *= circadianMultiplier;
        const noise = 0.8 + (Math.random() * 0.4);
        rate *= noise;
        return Math.max(1, Math.round(rate));
    }
    async generateBaselineTraffic(timestamp, eventRate) {
        const events = [];
        const eventCount = this.poissonRandom(eventRate);
        for (let i = 0; i < eventCount; i++) {
            const event = await this.generateLegitimateEvent(timestamp);
            events.push(event);
        }
        return events;
    }
    async generateLegitimateEvent(baseTime) {
        const region = this.selectRandomRegion();
        const sourceIP = this.generateRealisticIP(region);
        const protocol = this.selectProtocol(['HTTPS', 'HTTP', 'TCP'], [0.6, 0.35, 0.05]);
        return {
            id: this.generateEventId(),
            timestamp: baseTime + Math.random() * 60000,
            sourceIP,
            destinationIP: this.generateInternalIP(),
            protocol,
            requestCount: this.logNormalRandom(10, 5),
            threatScore: Math.max(0, Math.min(30, this.normalRandom(15, 8))),
            severity: 'low',
            description: this.generateLegitimateDescription(protocol),
            blocked: false
        };
    }
    async maybeGenerateAttacks(timestamp) {
        const events = [];
        const dailyProbability = 1 / (24 * 60 * 60 * 1000);
        for (const [attackType, probability] of Object.entries(this.config.attackProbabilities)) {
            if (Math.random() < probability * dailyProbability) {
                const attackEvents = await this.generateAttackScenario(attackType, timestamp);
                events.push(...attackEvents);
            }
        }
        return events;
    }
    async generateAttackScenario(attackType, startTime) {
        const generator = this.attackGenerators.get(attackType);
        if (!generator)
            return [];
        return generator.generateAttack(startTime);
    }
    initializeGenerators() {
        this.baselineGenerators = new Map([
            ['web_traffic', new WebTrafficGenerator(this.config)],
            ['api_requests', new APIRequestGenerator(this.config)],
            ['file_transfers', new FileTransferGenerator(this.config)]
        ]);
        this.attackGenerators = new Map([
            ['ddos', new DDoSGenerator(this.config)],
            ['bruteForce', new BruteForceGenerator(this.config)],
            ['portScan', new PortScanGenerator(this.config)],
            ['malware', new MalwareGenerator(this.config)]
        ]);
    }
    poissonRandom(lambda) {
        const L = Math.exp(-lambda);
        let k = 0;
        let p = 1;
        do {
            k++;
            p *= Math.random();
        } while (p > L);
        return k - 1;
    }
    normalRandom(mean, stdDev) {
        const u1 = Math.random();
        const u2 = Math.random();
        const z0 = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
        return z0 * stdDev + mean;
    }
    logNormalRandom(mean, stdDev) {
        const normal = this.normalRandom(0, 1);
        return Math.exp(mean + stdDev * normal);
    }
    selectRandomRegion() {
        const totalWeight = this.config.regions.reduce((sum, r) => sum + r.weight, 0);
        let random = Math.random() * totalWeight;
        for (const region of this.config.regions) {
            random -= region.weight;
            if (random <= 0)
                return region;
        }
        return this.config.regions[0];
    }
    selectProtocol(options, weights) {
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
        const firstOption = options[0];
        if (firstOption === undefined) {
            throw new Error('No valid options available');
        }
        return firstOption;
    }
    generateRealisticIP(region) {
        const range = region.ipRanges[Math.floor(Math.random() * region.ipRanges.length)];
        const [base] = range.split('/');
        const [a, b, c] = base.split('.').map(Number);
        const d = Math.floor(this.logNormalRandom(4, 1.5)) % 255;
        return `${a}.${b}.${c}.${d}`;
    }
    generateInternalIP() {
        const ranges = [
            '10.0.0.0/8',
            '172.16.0.0/12',
            '192.168.0.0/16'
        ];
        const selectedRange = ranges[Math.floor(Math.random() * ranges.length)];
        return '10.0.0.1';
    }
    generateEventId() {
        return `evt_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    }
    generateLegitimateDescription(protocol) {
        const descriptions = {
            HTTPS: ['Secure web browsing', 'API request', 'File download', 'Authentication'],
            HTTP: ['Web page request', 'Image loading', 'Form submission'],
            TCP: ['Database connection', 'Email transfer', 'File sync'],
            UDP: ['DNS query', 'Video streaming', 'Gaming traffic']
        };
        const options = descriptions[protocol] || ['Network traffic'];
        const selectedDescription = options[Math.floor(Math.random() * options.length)];
        return selectedDescription || 'Network traffic';
    }
    getNextEventInterval() {
        return -Math.log(Math.random()) * 1000;
    }
    getStreamingInterval() {
        return 100 + Math.random() * 900;
    }
    sortEventsByTime(events) {
        return events.sort((a, b) => a.timestamp - b.timestamp);
    }
    async sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    async fetchRealEvents() {
        return [];
    }
}
class BaselineGenerator {
    config;
    constructor(config) {
        this.config = config;
    }
}
class AttackGenerator {
    config;
    constructor(config) {
        this.config = config;
    }
}
class WebTrafficGenerator extends BaselineGenerator {
    async generateEvents(timestamp, count) {
        return [];
    }
}
class APIRequestGenerator extends BaselineGenerator {
    async generateEvents(timestamp, count) {
        return [];
    }
}
class FileTransferGenerator extends BaselineGenerator {
    async generateEvents(timestamp, count) {
        return [];
    }
}
class DDoSGenerator extends AttackGenerator {
    async generateAttack(startTime) {
        const events = [];
        const duration = 5 * 60 * 1000;
        const peakRequestsPerSecond = 10000;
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
                    blocked: t > 60000
                });
            }
        }
        return events;
    }
    calculateAttackIntensity(currentTime, totalDuration) {
        const progress = currentTime / totalDuration;
        if (progress < 0.1) {
            return progress * 10;
        }
        else if (progress < 0.8) {
            return 0.9 + Math.random() * 0.2;
        }
        else {
            return (1 - progress) * 5;
        }
    }
    generateBotnetIP() {
        const botnetRanges = [
            '192.168.1.0/24',
            '172.16.0.0/24',
            '10.0.100.0/24'
        ];
        return '192.168.1.' + Math.floor(Math.random() * 255);
    }
}
class BruteForceGenerator extends AttackGenerator {
    async generateAttack(startTime) {
        const events = [];
        const attackIP = this.generateAttackerIP();
        const duration = 10 * 60 * 1000;
        const attemptsPerMinute = 30;
        console.log(`[BruteForce] Generating brute force attack from ${attackIP}`);
        for (let t = 0; t < duration; t += 2000) {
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
                    responseCode: 401,
                    requestCount: 1,
                    threatScore: 75 + Math.random() * 20,
                    severity: 'high',
                    description: 'Failed login attempt - Brute force attack',
                    blocked: t > 120000,
                    country: 'RU'
                });
            }
        }
        return events;
    }
    generateAttackerIP() {
        const ranges = ['45.', '103.', '185.', '194.'];
        const range = ranges[Math.floor(Math.random() * ranges.length)];
        return `${range}${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
    }
}
class PortScanGenerator extends AttackGenerator {
    async generateAttack(startTime) {
        const events = [];
        const scannerIP = this.generateScannerIP();
        const targetIP = '10.0.0.1';
        const commonPorts = [
            21, 22, 23, 25, 53, 80, 110, 143, 443, 445,
            993, 995, 1433, 1521, 3306, 3389, 5432, 5900, 8080, 8443,
            27017, 5984, 6379, 9200, 11211, 50000
        ];
        console.log(`[PortScan] Generating port scan from ${scannerIP}`);
        for (let i = 0; i < commonPorts.length; i++) {
            const port = commonPorts[i];
            if (port === undefined)
                continue;
            events.push({
                id: `portscan_${startTime}_${i}`,
                timestamp: startTime + i * 500,
                sourceIP: scannerIP,
                destinationIP: targetIP,
                destinationPort: port,
                protocol: 'TCP',
                requestCount: 1,
                threatScore: 70 + Math.random() * 15,
                severity: 'medium',
                description: `Port scan - Reconnaissance on port ${port}`,
                blocked: i > 10,
                country: 'CN'
            });
        }
        return events;
    }
    generateScannerIP() {
        const scannerRanges = ['71.', '93.', '162.', '198.'];
        const range = scannerRanges[Math.floor(Math.random() * scannerRanges.length)];
        return `${range}${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
    }
}
class MalwareGenerator extends AttackGenerator {
    async generateAttack(startTime) {
        const events = [];
        const infectedIP = this.generateInfectedIP();
        const c2Server = this.generateC2Server();
        const beaconInterval = 300000;
        const duration = 60 * 60 * 1000;
        console.log(`[Malware] Generating C2 beaconing from ${infectedIP} to ${c2Server}`);
        for (let t = 0; t < duration; t += beaconInterval) {
            events.push({
                id: `malware_c2_${startTime}_${t}`,
                timestamp: startTime + t + (Math.random() * 10000 - 5000),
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
                blocked: t > 900000,
                country: 'RU'
            });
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
                    requestCount: 50,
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
    generateInfectedIP() {
        return `10.0.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
    }
    generateC2Server() {
        const c2Ranges = ['45.142.', '185.220.', '91.240.'];
        const range = c2Ranges[Math.floor(Math.random() * c2Ranges.length)];
        return `${range}${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
    }
}
//# sourceMappingURL=TrafficSimulator.js.map
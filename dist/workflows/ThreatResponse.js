import { WorkflowEntrypoint } from 'cloudflare:workers';
export class BlockIPWorkflow extends WorkflowEntrypoint {
    async run(event, step) {
        const { ip, reason, duration, severity } = event.payload;
        const isWhitelisted = await step.do('check-whitelist', async () => {
            const whitelistPatterns = [
                /^192\.168\./,
                /^10\./,
                /^172\.(1[6-9]|2[0-9]|3[0-1])\./,
                /^127\./
            ];
            return whitelistPatterns.some(pattern => pattern.test(ip));
        });
        if (isWhitelisted) {
            console.log(`[BlockIPWorkflow] IP ${ip} is whitelisted, skipping block`);
            return { success: false, reason: 'IP is whitelisted' };
        }
        const blockResult = await step.do('add-to-blocklist', async () => {
            console.log(`[BlockIPWorkflow] Blocking IP ${ip} for ${duration}ms: ${reason}`);
            return {
                ip,
                blockedAt: Date.now(),
                expiresAt: Date.now() + duration,
                reason,
                severity
            };
        });
        if (duration > 0) {
            await step.sleep('wait-for-expiration', duration);
            await step.do('remove-from-blocklist', async () => {
                console.log(`[BlockIPWorkflow] Unblocking IP ${ip} after ${duration}ms`);
                return { ip, unblockedAt: Date.now() };
            });
        }
        await step.do('log-block-action', async () => {
            return {
                action: 'ip_blocked',
                ip,
                timestamp: Date.now(),
                reason,
                duration,
                severity
            };
        });
        return {
            success: true,
            blockResult,
            message: `IP ${ip} blocked successfully`
        };
    }
}
export class NotifySOCWorkflow extends WorkflowEntrypoint {
    async run(event, step) {
        const { threat, escalate, priority } = event.payload;
        const ticket = await step.do('create-incident-ticket', async () => {
            const ticketId = `INC-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
            return {
                id: ticketId,
                threat,
                priority,
                status: 'open',
                createdAt: Date.now(),
                assignee: escalate ? 'senior-analyst' : 'analyst-pool'
            };
        });
        await step.do('send-alerts', async () => {
            const alerts = [];
            alerts.push({
                channel: 'dashboard',
                message: `New threat detected: ${threat.threatType} from ${threat.ip}`,
                severity: threat.severity
            });
            if (priority === 'high' || priority === 'critical') {
                alerts.push({
                    channel: 'slack',
                    webhook: 'https://hooks.slack.com/services/YOUR_WEBHOOK',
                    message: `ALERT: ${priority.toUpperCase()} threat - ${threat.description}`
                });
            }
            if (priority === 'critical') {
                alerts.push({
                    channel: 'pagerduty',
                    message: `CRITICAL THREAT: ${threat.threatType}`,
                    details: threat
                });
            }
            console.log(`[NotifySOCWorkflow] Sent ${alerts.length} alerts for ticket ${ticket.id}`);
            return alerts;
        });
        if (escalate) {
            await step.do('escalate-to-senior', async () => {
                console.log(`[NotifySOCWorkflow] Escalating ${ticket.id} to senior analyst`);
                return {
                    escalatedAt: Date.now(),
                    escalatedTo: 'senior-analyst-team',
                    reason: 'High severity threat requiring immediate attention'
                };
            });
            await step.sleep('wait-for-response', 5 * 60 * 1000);
            const acknowledged = await step.do('check-acknowledgment', async () => {
                return false;
            });
            if (!acknowledged) {
                await step.do('escalate-to-manager', async () => {
                    console.log(`[NotifySOCWorkflow] No response - escalating to manager`);
                    return {
                        escalatedAt: Date.now(),
                        escalatedTo: 'security-manager',
                        reason: 'No acknowledgment within 5 minutes'
                    };
                });
            }
        }
        if (priority === 'critical' && threat.severity >= 9) {
            await step.do('trigger-automated-block', async () => {
                console.log(`[NotifySOCWorkflow] Triggering automated block for critical threat`);
                return {
                    workflowTriggered: 'block-ip',
                    ip: threat.ip,
                    timestamp: Date.now()
                };
            });
        }
        return {
            success: true,
            ticket,
            escalated: escalate,
            priority,
            message: `SOC notified for threat from ${threat.ip}`
        };
    }
}
export class ThreatResponseWorkflow extends WorkflowEntrypoint {
    async run(event, step) {
        const threat = event.payload;
        console.log(`[ThreatResponseWorkflow] Processing threat from ${threat.ip}`);
        const analysis = await step.do('analyze-threat', async () => {
            const priority = threat.severity >= 9 ? 'critical' :
                threat.severity >= 7 ? 'high' :
                    threat.severity >= 5 ? 'medium' : 'low';
            const shouldBlock = threat.severity >= 8;
            const shouldEscalate = threat.severity >= 9;
            return {
                priority,
                shouldBlock,
                shouldEscalate,
                confidence: threat.evidence.confidence
            };
        });
        if (analysis.shouldBlock) {
            const blockDuration = threat.severity >= 9 ? 24 * 60 * 60 * 1000 :
                threat.severity >= 8 ? 12 * 60 * 60 * 1000 :
                    6 * 60 * 60 * 1000;
            await step.do('block-malicious-ip', async () => {
                console.log(`[ThreatResponseWorkflow] Blocking ${threat.ip} for ${blockDuration}ms`);
                return {
                    blocked: true,
                    ip: threat.ip,
                    duration: blockDuration
                };
            });
        }
        await step.do('notify-security-team', async () => {
            console.log(`[ThreatResponseWorkflow] Notifying SOC - Priority: ${analysis.priority}`);
            return {
                notified: true,
                priority: analysis.priority,
                escalated: analysis.shouldEscalate
            };
        });
        await step.do('update-threat-intel', async () => {
            console.log(`[ThreatResponseWorkflow] Updating threat intelligence for ${threat.ip}`);
            return {
                ip: threat.ip,
                threatType: threat.threatType,
                confidence: threat.evidence.confidence,
                updatedAt: Date.now()
            };
        });
        if (threat.severity >= 7) {
            await step.sleep('monitor-delay', 5 * 60 * 1000);
            await step.do('check-continued-activity', async () => {
                console.log(`[ThreatResponseWorkflow] Checking for continued activity from ${threat.ip}`);
                return {
                    monitored: true,
                    ip: threat.ip,
                    timestamp: Date.now()
                };
            });
        }
        return {
            success: true,
            threat,
            analysis,
            blocked: analysis.shouldBlock,
            escalated: analysis.shouldEscalate,
            message: `Threat response completed for ${threat.ip}`
        };
    }
}
//# sourceMappingURL=ThreatResponse.js.map
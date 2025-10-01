/**
 * Cloudflare Workflows for Automated Threat Response
 * Implements automated IP blocking, incident escalation, and SOC notifications
 */

import { WorkflowEntrypoint, WorkflowStep, WorkflowEvent } from 'cloudflare:workers';

export interface ThreatEvent {
  ip: string;
  severity: number;
  threatType: string;
  description: string;
  timestamp: number;
  evidence: {
    requestCount: number;
    attackPattern: string;
    confidence: number;
  };
}

export interface BlockIPParams {
  ip: string;
  reason: string;
  duration: number; // milliseconds
  severity: number;
}

export interface NotifySOCParams {
  threat: ThreatEvent;
  escalate: boolean;
  priority: 'low' | 'medium' | 'high' | 'critical';
}

/**
 * Automated IP Blocking Workflow
 * Blocks malicious IPs with automatic expiration
 */
export class BlockIPWorkflow extends WorkflowEntrypoint<Env, BlockIPParams> {
  override async run(event: WorkflowEvent<BlockIPParams>, step: WorkflowStep) {
    const { ip, reason, duration, severity } = event.payload;

    // Step 1: Check whitelist
    const isWhitelisted = await step.do('check-whitelist', async () => {
      // Check if IP is in whitelist (internal IPs, known good IPs)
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

    // Step 2: Add to blocklist
    const blockResult = await step.do('add-to-blocklist', async () => {
      // In production, this would call Cloudflare Firewall Rules API
      // or update a KV namespace with blocked IPs
      console.log(`[BlockIPWorkflow] Blocking IP ${ip} for ${duration}ms: ${reason}`);

      return {
        ip,
        blockedAt: Date.now(),
        expiresAt: Date.now() + duration,
        reason,
        severity
      };
    });

    // Step 3: Schedule automatic unblock
    if (duration > 0) {
      await step.sleep('wait-for-expiration', duration);

      await step.do('remove-from-blocklist', async () => {
        console.log(`[BlockIPWorkflow] Unblocking IP ${ip} after ${duration}ms`);
        // In production, remove from Cloudflare Firewall Rules
        return { ip, unblockedAt: Date.now() };
      });
    }

    // Step 4: Log action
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

/**
 * SOC Notification Workflow
 * Notifies security team and escalates critical threats
 */
export class NotifySOCWorkflow extends WorkflowEntrypoint<Env, NotifySOCParams> {
  override async run(event: WorkflowEvent<NotifySOCParams>, step: WorkflowStep) {
    const { threat, escalate, priority } = event.payload;

    // Step 1: Create incident ticket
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

    // Step 2: Send alerts based on priority
    await step.do('send-alerts', async () => {
      const alerts = [];

      // Always send to monitoring dashboard
      alerts.push({
        channel: 'dashboard',
        message: `New threat detected: ${threat.threatType} from ${threat.ip}`,
        severity: threat.severity
      });

      // High/Critical: Send to Slack/Teams
      if (priority === 'high' || priority === 'critical') {
        alerts.push({
          channel: 'slack',
          webhook: 'https://hooks.slack.com/services/YOUR_WEBHOOK',
          message: `ALERT: ${priority.toUpperCase()} threat - ${threat.description}`
        });
      }

      // Critical: Send to PagerDuty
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

    // Step 3: Escalate if needed
    if (escalate) {
      await step.do('escalate-to-senior', async () => {
        console.log(`[NotifySOCWorkflow] Escalating ${ticket.id} to senior analyst`);

        return {
          escalatedAt: Date.now(),
          escalatedTo: 'senior-analyst-team',
          reason: 'High severity threat requiring immediate attention'
        };
      });

      // Wait 5 minutes for response
      await step.sleep('wait-for-response', 5 * 60 * 1000);

      // Check if acknowledged
      const acknowledged = await step.do('check-acknowledgment', async () => {
        // In production, check if ticket was acknowledged
        // For demo, we'll simulate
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

    // Step 4: Trigger automated response if critical
    if (priority === 'critical' && threat.severity >= 9) {
      await step.do('trigger-automated-block', async () => {
        console.log(`[NotifySOCWorkflow] Triggering automated block for critical threat`);

        // Trigger BlockIPWorkflow
        // In production: await env.WORKFLOWS.get('block-ip').run(...)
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

/**
 * Comprehensive Threat Response Workflow
 * Orchestrates detection, analysis, blocking, and notification
 */
export class ThreatResponseWorkflow extends WorkflowEntrypoint<Env, ThreatEvent> {
  override async run(event: WorkflowEvent<ThreatEvent>, step: WorkflowStep) {
    const threat = event.payload;

    console.log(`[ThreatResponseWorkflow] Processing threat from ${threat.ip}`);

    // Step 1: Analyze threat severity
    const analysis = await step.do('analyze-threat', async () => {
      const priority =
        threat.severity >= 9 ? 'critical' :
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

    // Step 2: Block IP if warranted
    if (analysis.shouldBlock) {
      const blockDuration =
        threat.severity >= 9 ? 24 * 60 * 60 * 1000 : // 24 hours
        threat.severity >= 8 ? 12 * 60 * 60 * 1000 : // 12 hours
        6 * 60 * 60 * 1000; // 6 hours

      await step.do('block-malicious-ip', async () => {
        console.log(`[ThreatResponseWorkflow] Blocking ${threat.ip} for ${blockDuration}ms`);

        // In production: trigger BlockIPWorkflow
        return {
          blocked: true,
          ip: threat.ip,
          duration: blockDuration
        };
      });
    }

    // Step 3: Notify SOC
    await step.do('notify-security-team', async () => {
      console.log(`[ThreatResponseWorkflow] Notifying SOC - Priority: ${analysis.priority}`);

      // In production: trigger NotifySOCWorkflow
      return {
        notified: true,
        priority: analysis.priority,
        escalated: analysis.shouldEscalate
      };
    });

    // Step 4: Update threat intelligence
    await step.do('update-threat-intel', async () => {
      console.log(`[ThreatResponseWorkflow] Updating threat intelligence for ${threat.ip}`);

      // In production: update Vectorize with new threat pattern
      return {
        ip: threat.ip,
        threatType: threat.threatType,
        confidence: threat.evidence.confidence,
        updatedAt: Date.now()
      };
    });

    // Step 5: Monitor for continued activity
    if (threat.severity >= 7) {
      await step.sleep('monitor-delay', 5 * 60 * 1000); // 5 minutes

      await step.do('check-continued-activity', async () => {
        console.log(`[ThreatResponseWorkflow] Checking for continued activity from ${threat.ip}`);

        // In production: query recent events for this IP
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

// Type definitions for environment
interface Env {
  WORKFLOWS: Fetcher;
  KV_BLOCKLIST: KVNamespace;
  KV_THREAT_INTEL: KVNamespace;
}
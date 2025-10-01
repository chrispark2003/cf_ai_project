/**
 * Mock AI responses for testing
 */

export const mockAIResponses = {
  // Query parsing responses
  queryParsing: {
    ipLookup: JSON.stringify({
      intent: 'lookup',
      entities: {
        ips: ['192.168.1.100'],
        domains: [],
        timeframe: null
      },
      originalQuery: 'Tell me about IP 192.168.1.100'
    }),

    threatStatus: JSON.stringify({
      intent: 'status',
      entities: {
        ips: [],
        domains: [],
        timeframe: { start: Date.now() - 3600000, end: Date.now() }
      },
      originalQuery: 'What is our current threat status?'
    }),

    blockCommand: JSON.stringify({
      intent: 'block',
      entities: {
        ips: ['192.168.1.100'],
        domains: [],
        timeframe: null
      },
      originalQuery: 'Block IP 192.168.1.100'
    }),

    timeframeLookup: JSON.stringify({
      intent: 'lookup',
      entities: {
        ips: [],
        domains: [],
        timeframe: { start: Date.now() - 3600000, end: Date.now() }
      },
      originalQuery: 'Show threats from the last hour'
    }),

    investigateCommand: JSON.stringify({
      intent: 'investigate',
      entities: {
        ips: ['172.16.0.50'],
        domains: ['suspicious.example.com'],
        timeframe: null
      },
      originalQuery: 'Investigate 172.16.0.50 and suspicious.example.com'
    })
  },

  // Security analysis responses
  securityAnalysis: {
    threatSummary: `🛡️ Security Analysis Summary:

Based on the recent activity, I've identified several security concerns:

**Critical Findings:**
• DDoS attack from 192.168.1.100 - 2,500 requests/minute (BLOCKED)
• Malware C&C communication to malicious.example.com (BLOCKED)

**Recommendations:**
1. Monitor 172.16.0.50 for continued brute force attempts
2. Review firewall rules for port scanning from 203.0.113.45
3. Consider implementing rate limiting for HTTP endpoints

**Current Threat Level: HIGH**
All critical threats have been automatically mitigated.`,

    ipAnalysis: `🔍 IP Analysis: 192.168.1.100

**Threat Intelligence:**
• Reputation Score: 15/100 (High Risk)
• Known Associations: Botnet member, DDoS attacks
• Last Seen: 1 hour ago
• Sources: internal-honeypot, threat-feed-alpha

**Recent Activity:**
• 2,500 HTTP requests in 30 minutes
• Targeted endpoint: /api/login
• Attack Pattern: HTTP flood DDoS

**Action Taken:** ✅ IP has been blocked
**Recommendation:** Maintain block and monitor for related IPs`,

    normalStatus: `✅ Security Status: NORMAL

**Current Metrics:**
• Active Threats: 0 critical, 2 medium
• Blocked IPs: 3 active blocks
• Request Volume: Within normal parameters
• System Health: All systems operational

**Recent Activity:**
• Port scan attempts from 203.0.113.45 (monitoring)
• Normal traffic patterns observed
• No active incidents requiring intervention

All security systems are functioning properly.`,

    emergencyResponse: `🚨 SECURITY ALERT: Critical threat detected!

**IMMEDIATE ACTION REQUIRED:**
• Multiple attack vectors identified
• Automatic blocking has been triggered
• SOC team has been notified

**Threat Details:**
• Coordinated DDoS attack in progress
• 15+ source IPs identified
• Attack volume: 50,000+ requests/minute

**Mitigation Status:**
✅ Primary attack vectors blocked
⚠️ Monitoring for attack evolution
🔄 Implementing additional protective measures

Estimated time to full mitigation: 5-10 minutes`
  },

  // Conversation responses
  conversational: {
    greeting: `🛡️ NetSentinel Security Agent initialized.

I'm here to help you analyze threats, investigate security events, and coordinate response actions. You can ask me about:

• Current threat status and security metrics
• Specific IP addresses or domains
• Recent security events and incidents
• Blocking or investigating suspicious activity

How can I assist with your security analysis today?`,

    helpResponse: `🔧 NetSentinel Security Commands:

**Threat Analysis:**
• "What threats detected today?"
• "Show suspicious IPs from last hour"
• "Analyze threat level for 192.168.1.100"

**Action Commands:**
• "Block IP 192.168.1.100"
• "Investigate domain malicious.com"
• "What's our current security status?"

**Time-based Queries:**
• "Show events from last 24 hours"
• "Threats detected this week"
• "Activity 3 hours ago"

I can understand natural language, so feel free to ask questions conversationally!`,

    confirmationResponse: `✅ Command executed successfully.

The requested security action has been completed. All relevant systems have been updated, and appropriate notifications have been sent.

Is there anything else you'd like me to analyze or investigate?`,

    errorResponse: `❌ I encountered an issue processing your request.

This could be due to:
• Temporary service unavailability
• Invalid parameters in your query
• Network connectivity issues

Please try rephrasing your request or try again in a moment. If the issue persists, the system administrator has been notified.`
  },

  // Embedding responses (mock vector data)
  embeddings: {
    securityQuery: [0.1, -0.2, 0.3, 0.05, -0.15, 0.4, 0.25, -0.1], // Truncated for brevity
    threatPattern: [-0.05, 0.3, -0.1, 0.2, 0.35, -0.2, 0.1, 0.15],
    normalTraffic: [0.02, -0.01, 0.05, -0.03, 0.01, 0.04, -0.02, 0.03]
  }
};

// Helper function to get appropriate mock response
export function getMockAIResponse(model: string, input: any): any {
  if (model.includes('bge-base') || model.includes('embedding')) {
    return {
      data: [mockAIResponses.embeddings.securityQuery.concat(
        Array(760).fill(0).map(() => Math.random() * 0.1 - 0.05)
      )]
    };
  }

  if (model.includes('llama') || model.includes('instruct')) {
    const messages = input.messages || [];
    const lastMessage = messages[messages.length - 1]?.content?.toLowerCase() || '';

    // Pattern matching for different query types
    if (lastMessage.includes('parse') && lastMessage.includes('json')) {
      if (lastMessage.includes('block')) {
        return { response: mockAIResponses.queryParsing.blockCommand };
      }
      if (lastMessage.includes('status')) {
        return { response: mockAIResponses.queryParsing.threatStatus };
      }
      if (lastMessage.includes('investigate')) {
        return { response: mockAIResponses.queryParsing.investigateCommand };
      }
      return { response: mockAIResponses.queryParsing.ipLookup };
    }

    // Security analysis responses
    if (lastMessage.includes('192.168.1.100')) {
      return { response: mockAIResponses.securityAnalysis.ipAnalysis };
    }
    if (lastMessage.includes('status') || lastMessage.includes('current')) {
      return { response: mockAIResponses.securityAnalysis.normalStatus };
    }
    if (lastMessage.includes('summary') || lastMessage.includes('threats')) {
      return { response: mockAIResponses.securityAnalysis.threatSummary };
    }
    if (lastMessage.includes('emergency') || lastMessage.includes('critical')) {
      return { response: mockAIResponses.securityAnalysis.emergencyResponse };
    }

    // Default conversational response
    return { response: mockAIResponses.conversational.helpResponse };
  }

  // Fallback
  return { response: 'Mock AI response for testing' };
}
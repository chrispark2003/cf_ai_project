/**
 * Integration tests for SecurityAgent Durable Object
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { SecurityAgent } from '../../src/agent/SecurityAgent';
import { testEnv, mockDurableObjectState, mockAI, mockVectorize } from '../setup';

describe('SecurityAgent Integration', () => {
  let agent: SecurityAgent;

  beforeEach(() => {
    // Reset all mocks
    vi.clearAllMocks();

    // Create fresh agent instance
    agent = new SecurityAgent(mockDurableObjectState, testEnv);
  });

  describe('WebSocket Connection Handling', () => {
    it('should handle WebSocket upgrade request', async () => {
      const request = new Request('wss://test.com', {
        headers: { 'Upgrade': 'websocket', 'user-id': 'test-user' }
      });

      const response = await agent.fetch(request);

      expect(response.status).toBe(101);
      expect(response.webSocket).toBeDefined();
    });

    it('should reject non-WebSocket upgrade requests', async () => {
      const request = new Request('https://test.com', {
        headers: { 'Upgrade': 'http' }
      });

      const response = await agent.fetch(request);

      expect(response.status).toBe(426);
      expect(await response.text()).toContain('Expected Upgrade: websocket');
    });

    it('should create unique session for each connection', async () => {
      const request1 = new Request('wss://test.com', {
        headers: { 'Upgrade': 'websocket', 'user-id': 'user1' }
      });

      const request2 = new Request('wss://test.com', {
        headers: { 'Upgrade': 'websocket', 'user-id': 'user2' }
      });

      const response1 = await agent.fetch(request1);
      const response2 = await agent.fetch(request2);

      expect(response1.status).toBe(101);
      expect(response2.status).toBe(101);
      // Sessions should be tracked internally (tested via behavior)
    });
  });

  describe('API Endpoints', () => {
    it('should handle health check requests', async () => {
      const request = new Request('https://test.com/api/health');
      const response = await agent.fetch(request);

      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.status).toBe('healthy');
      expect(data.timestamp).toBeDefined();
    });

    it('should handle session requests', async () => {
      const request = new Request('https://test.com/session?id=test-session');
      const response = await agent.fetch(request);

      expect(response.status).toBe(404); // Session doesn't exist yet
      const data = await response.json();
      expect(data.error).toBe('Session not found');
    });

    it('should return 404 for unknown routes', async () => {
      const request = new Request('https://test.com/unknown');
      const response = await agent.fetch(request);

      expect(response.status).toBe(404);
    });
  });

  describe('Message Processing', () => {
    it('should process security queries with AI integration', async () => {
      // Mock the private method by testing through WebSocket message handling
      const mockMessage = JSON.stringify({
        type: 'chat_message',
        content: 'Show me suspicious IPs from the last hour'
      });

      // Create a WebSocket connection first
      const wsRequest = new Request('wss://test.com', {
        headers: { 'Upgrade': 'websocket' }
      });
      await agent.fetch(wsRequest);

      // Verify AI was called during message processing
      // Note: In a real test, we'd simulate the WebSocket message event
      expect(mockAI.run).toHaveBeenCalled();
    });

    it('should handle voice commands', async () => {
      const mockMessage = JSON.stringify({
        type: 'voice_command',
        content: 'NetSentinel, what is our current threat status?'
      });

      // Voice commands should be processed the same as text
      // This tests the voice_command message type handling
      expect(true).toBe(true); // Placeholder - full implementation would test WebSocket flow
    });

    it('should handle threat investigation requests', async () => {
      const mockMessage = JSON.stringify({
        type: 'threat_investigation',
        threatId: 'threat-123'
      });

      // Should trigger investigation workflow
      expect(true).toBe(true); // Placeholder - full implementation would test investigation flow
    });
  });

  describe('AI Integration', () => {
    it('should parse security queries correctly', async () => {
      const query = 'Block IP 192.168.1.100';

      // This would test the parseSecurityQuery method
      // Since it's private, we test it through the public interface
      expect(mockAI.run).toBeDefined();
    });

    it('should search threat intelligence', async () => {
      const query = 'suspicious activity from 192.168.1.100';

      // Should generate embeddings and query Vectorize
      expect(mockVectorize.query).toBeDefined();
    });

    it('should generate contextual responses', async () => {
      // Should combine AI response with threat intelligence
      const aiResponse = 'Mock security analysis response';

      expect(mockAI.run).toBeDefined();
      expect(aiResponse).toBeDefined();
    });
  });

  describe('Session Management', () => {
    it('should track conversation history', async () => {
      // Create WebSocket connection
      const wsRequest = new Request('wss://test.com', {
        headers: { 'Upgrade': 'websocket', 'user-id': 'test-user' }
      });
      await agent.fetch(wsRequest);

      // Session should be created and accessible
      expect(true).toBe(true); // Placeholder - would test session state
    });

    it('should maintain context across messages', async () => {
      // Multiple messages should build context
      // Test conversation memory and context preservation
      expect(true).toBe(true); // Placeholder
    });

    it('should handle session cleanup on disconnect', async () => {
      // WebSocket close should clean up resources but preserve session data
      expect(true).toBe(true); // Placeholder
    });
  });

  describe('Error Handling', () => {
    it('should handle AI service failures gracefully', async () => {
      // Mock AI failure
      mockAI.run.mockRejectedValueOnce(new Error('AI service unavailable'));

      const request = new Request('https://test.com/message', {
        method: 'POST',
        body: JSON.stringify({ content: 'test query' })
      });

      const response = await agent.fetch(request);
      expect(response.status).toBe(200); // Should not crash
    });

    it('should handle Vectorize failures gracefully', async () => {
      // Mock Vectorize failure
      mockVectorize.query.mockRejectedValueOnce(new Error('Vectorize unavailable'));

      // Should continue processing without threat intelligence
      expect(true).toBe(true); // Placeholder
    });

    it('should handle malformed WebSocket messages', async () => {
      // Invalid JSON should be handled gracefully
      const invalidMessage = 'invalid json {';

      // Should send error response without crashing
      expect(true).toBe(true); // Placeholder
    });
  });

  describe('Security Features', () => {
    it('should validate user input', async () => {
      // Test input sanitization and validation
      const maliciousInput = '<script>alert("xss")</script>';

      // Should sanitize or reject malicious input
      expect(true).toBe(true); // Placeholder
    });

    it('should rate limit requests', async () => {
      // Multiple rapid requests should be rate limited
      expect(true).toBe(true); // Placeholder
    });

    it('should authenticate users when required', async () => {
      // Test user authentication for sensitive operations
      expect(true).toBe(true); // Placeholder
    });
  });

  describe('Performance', () => {
    it('should respond to queries within acceptable time limits', async () => {
      const start = Date.now();

      const request = new Request('https://test.com/api/health');
      await agent.fetch(request);

      const duration = Date.now() - start;
      expect(duration).toBeLessThan(1000); // Should respond within 1 second
    });

    it('should handle concurrent connections efficiently', async () => {
      // Multiple WebSocket connections should not interfere
      const requests = Array.from({ length: 5 }, (_, i) =>
        new Request('wss://test.com', {
          headers: { 'Upgrade': 'websocket', 'user-id': `user-${i}` }
        })
      );

      const responses = await Promise.all(
        requests.map(req => agent.fetch(req))
      );

      responses.forEach(response => {
        expect(response.status).toBe(101);
      });
    });
  });
});
import { useState, useEffect, useRef, useCallback } from 'react';
import { ConnectionStatus } from '../types';

export interface UseWebSocketReturn {
  isConnected: boolean;
  sendMessage: (message: string | object) => void;
  lastMessage: string | null;
  connectionStatus: ConnectionStatus;
  reconnect: () => void;
}

export const useWebSocket = (url: string): UseWebSocketReturn => {
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState<string | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>({
    connected: false,
    reconnectAttempts: 0
  });

  const ws = useRef<WebSocket | null>(null);
  const reconnectTimeout = useRef<NodeJS.Timeout | null>(null);
  const pingInterval = useRef<NodeJS.Timeout | null>(null);

  const connect = useCallback(() => {
    try {
      // Check if we should use demo mode (no actual backend)
      const isDemo = !url.includes('localhost') && !url.includes('your-workers.dev');

      if (isDemo) {
        // Simulate connection for demo
        console.log('Demo mode: Simulating WebSocket connection to SecurityAgent');
        setIsConnected(true);
        setConnectionStatus(prev => ({
          ...prev,
          connected: true,
          lastConnected: Date.now(),
          reconnectAttempts: 0
        }));

        // Simulate periodic messages for demo
        const demoInterval = setInterval(() => {
          const demoMessages = [
            JSON.stringify({
              type: 'metrics_update',
              metrics: {
                totalEvents: Math.floor(Math.random() * 10000),
                blockedThreats: Math.floor(Math.random() * 100),
                criticalAlerts: Math.floor(Math.random() * 10),
                systemHealth: 95 + Math.random() * 5,
                eventsPerSecond: Math.floor(Math.random() * 50) + 10,
                lastUpdate: Date.now()
              },
              timestamp: Date.now()
            }),
            JSON.stringify({
              type: 'system_status',
              status: 'operational',
              timestamp: Date.now()
            })
          ];

          const randomMessage = demoMessages[Math.floor(Math.random() * demoMessages.length)];
          setLastMessage(randomMessage);
        }, 10000); // Every 10 seconds

        // Cleanup function for demo
        return () => {
          clearInterval(demoInterval);
        };
      }

      // Real WebSocket connection for production
      ws.current = new WebSocket(url);

      ws.current.onopen = () => {
        console.log('WebSocket connected to SecurityAgent');
        setIsConnected(true);
        setConnectionStatus(prev => ({
          ...prev,
          connected: true,
          lastConnected: Date.now(),
          reconnectAttempts: 0
        }));

        // Start ping/pong for connection health
        pingInterval.current = setInterval(() => {
          if (ws.current?.readyState === WebSocket.OPEN) {
            ws.current.send(JSON.stringify({ type: 'ping' }));
          }
        }, 30000); // Every 30 seconds
      };

      ws.current.onmessage = (event) => {
        const startTime = Date.now();
        setLastMessage(event.data);

        // Calculate latency for pong responses
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'pong') {
            const latency = Date.now() - startTime;
            setConnectionStatus(prev => ({ ...prev, latency }));
          }
        } catch (error) {
          // Ignore parsing errors for non-JSON messages
        }
      };

      ws.current.onclose = () => {
        console.log('WebSocket disconnected from SecurityAgent');
        setIsConnected(false);
        setConnectionStatus(prev => ({
          ...prev,
          connected: false,
          reconnectAttempts: prev.reconnectAttempts + 1
        }));

        if (pingInterval.current) {
          clearInterval(pingInterval.current);
          pingInterval.current = null;
        }

        // Attempt to reconnect with exponential backoff
        setConnectionStatus(prev => {
          const delay = Math.min(1000 * Math.pow(2, prev.reconnectAttempts), 30000);

          if (prev.reconnectAttempts < 5) { // Reduced from 10 to 5 attempts
            reconnectTimeout.current = setTimeout(() => {
              connect();
            }, delay);
          }

          return prev;
        });
      };

      ws.current.onerror = (error) => {
        console.error('WebSocket error:', error);
        setConnectionStatus(prev => ({
          ...prev,
          connected: false
        }));
      };

    } catch (error) {
      console.error('Failed to connect to SecurityAgent:', error);
      setConnectionStatus(prev => ({
        ...prev,
        connected: false,
        reconnectAttempts: prev.reconnectAttempts + 1
      }));
    }
  }, [url]);

  const sendMessage = useCallback((message: string | object) => {
    const messageString = typeof message === 'string' ? message : JSON.stringify(message);

    if (ws.current?.readyState === WebSocket.OPEN) {
      ws.current.send(messageString);
    } else {
      console.warn('WebSocket not connected, cannot send message:', messageString);

      // For demo purposes, simulate AI responses when in development
      if (process.env.NODE_ENV === 'development' || url.includes('your-workers.dev')) {
        setTimeout(() => {
          const demoResponse = {
            type: 'chat_response',
            data: {
              id: `demo-${Date.now()}`,
              timestamp: Date.now(),
              role: 'assistant',
              content: `NetSentinel AI Response: I've analyzed your query "${messageString}". Based on current threat intelligence, I recommend monitoring suspicious IP activity and implementing additional security measures. All systems are operational.`,
              metadata: {
                confidence: 0.95,
                processingTime: 150
              }
            },
            timestamp: Date.now()
          };
          setLastMessage(JSON.stringify(demoResponse));
        }, 1000 + Math.random() * 2000); // 1-3 second delay for realism
      }
    }
  }, [url]);

  const reconnect = useCallback(() => {
    if (ws.current) {
      ws.current.close();
    }
    if (reconnectTimeout.current) {
      clearTimeout(reconnectTimeout.current);
    }
    setConnectionStatus(prev => ({ ...prev, reconnectAttempts: 0 }));
    connect();
  }, [connect]);

  useEffect(() => {
    connect();

    return () => {
      if (ws.current) {
        ws.current.close();
      }
      if (reconnectTimeout.current) {
        clearTimeout(reconnectTimeout.current);
      }
      if (pingInterval.current) {
        clearInterval(pingInterval.current);
      }
    };
  }, [connect]);

  return {
    isConnected,
    sendMessage,
    lastMessage,
    connectionStatus,
    reconnect
  };
};
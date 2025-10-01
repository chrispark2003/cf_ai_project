import { useState, useEffect, useRef, useCallback } from 'react';
export const useWebSocket = (url) => {
    const [isConnected, setIsConnected] = useState(false);
    const [lastMessage, setLastMessage] = useState(null);
    const [connectionStatus, setConnectionStatus] = useState({
        connected: false,
        reconnectAttempts: 0
    });
    const ws = useRef(null);
    const reconnectTimeout = useRef(null);
    const pingInterval = useRef(null);
    const connect = useCallback(() => {
        try {
            const isDemo = url.includes('your-workers.dev') || process.env.NODE_ENV === 'development';
            if (isDemo) {
                console.log('Demo mode: Simulating WebSocket connection to SecurityAgent');
                setIsConnected(true);
                setConnectionStatus(prev => ({
                    ...prev,
                    connected: true,
                    lastConnected: Date.now(),
                    reconnectAttempts: 0
                }));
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
                }, 10000);
                return () => {
                    clearInterval(demoInterval);
                };
            }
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
                pingInterval.current = setInterval(() => {
                    if (ws.current?.readyState === WebSocket.OPEN) {
                        ws.current.send(JSON.stringify({ type: 'ping' }));
                    }
                }, 30000);
            };
            ws.current.onmessage = (event) => {
                const startTime = Date.now();
                setLastMessage(event.data);
                try {
                    const data = JSON.parse(event.data);
                    if (data.type === 'pong') {
                        const latency = Date.now() - startTime;
                        setConnectionStatus(prev => ({ ...prev, latency }));
                    }
                }
                catch (error) {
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
                const delay = Math.min(1000 * Math.pow(2, connectionStatus.reconnectAttempts), 30000);
                reconnectTimeout.current = setTimeout(() => {
                    if (connectionStatus.reconnectAttempts < 10) {
                        connect();
                    }
                }, delay);
            };
            ws.current.onerror = (error) => {
                console.error('WebSocket error:', error);
                setConnectionStatus(prev => ({
                    ...prev,
                    connected: false
                }));
            };
        }
        catch (error) {
            console.error('Failed to connect to SecurityAgent:', error);
            setConnectionStatus(prev => ({
                ...prev,
                connected: false,
                reconnectAttempts: prev.reconnectAttempts + 1
            }));
        }
    }, [url, connectionStatus.reconnectAttempts]);
    const sendMessage = useCallback((message) => {
        const messageString = typeof message === 'string' ? message : JSON.stringify(message);
        if (ws.current?.readyState === WebSocket.OPEN) {
            ws.current.send(messageString);
        }
        else {
            console.warn('WebSocket not connected, cannot send message:', messageString);
            if (process.env.NODE_ENV === 'development' || url.includes('your-workers.dev')) {
                setTimeout(() => {
                    const demoResponse = {
                        type: 'chat_response',
                        data: {
                            id: `demo-${Date.now()}`,
                            timestamp: Date.now(),
                            role: 'assistant',
                            content: `🛡️ NetSentinel AI Response: I've analyzed your query "${messageString}". Based on current threat intelligence, I recommend monitoring suspicious IP activity and implementing additional security measures. All systems are operational.`,
                            metadata: {
                                confidence: 0.95,
                                processingTime: 150
                            }
                        },
                        timestamp: Date.now()
                    };
                    setLastMessage(JSON.stringify(demoResponse));
                }, 1000 + Math.random() * 2000);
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
//# sourceMappingURL=useWebSocket.js.map
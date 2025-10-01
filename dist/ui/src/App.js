import React, { useState, useEffect } from 'react';
import { AlertTriangle, Activity, Lock, Zap } from 'lucide-react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ChatInterface from './components/ChatInterface';
import ThreatAnalysis from './components/ThreatAnalysis';
import SystemStatus from './components/SystemStatus';
import { useWebSocket } from './hooks/useWebSocket';
const App = () => {
    const [activeView, setActiveView] = useState('dashboard');
    const [threats, setThreats] = useState([]);
    const [metrics, setMetrics] = useState({
        totalEvents: 0,
        blockedThreats: 0,
        criticalAlerts: 0,
        systemHealth: 98,
        eventsPerSecond: 0,
        lastUpdate: Date.now()
    });
    const { isConnected, sendMessage, lastMessage, connectionStatus } = useWebSocket('wss://netsentinel.your-workers.dev');
    useEffect(() => {
        if (lastMessage) {
            try {
                const data = JSON.parse(lastMessage);
                switch (data.type) {
                    case 'security_events':
                        setThreats(prev => [...data.events, ...prev].slice(0, 100));
                        break;
                    case 'metrics_update':
                        setMetrics(data.metrics);
                        break;
                    case 'threat_alert':
                        setThreats(prev => [data.event, ...prev].slice(0, 100));
                        break;
                    default:
                        console.log('Unknown message type:', data.type);
                }
            }
            catch (error) {
                console.error('Error parsing WebSocket message:', error);
            }
        }
    }, [lastMessage]);
    useEffect(() => {
        const interval = setInterval(() => {
            setMetrics(prev => ({
                ...prev,
                totalEvents: prev.totalEvents + Math.floor(Math.random() * 10),
                eventsPerSecond: Math.floor(Math.random() * 50) + 10,
                lastUpdate: Date.now()
            }));
            if (Math.random() < 0.1) {
                const simulatedThreat = {
                    id: `demo-${Date.now()}`,
                    timestamp: Date.now(),
                    sourceIP: `192.168.1.${Math.floor(Math.random() * 255)}`,
                    destinationIP: '10.0.0.1',
                    protocol: 'HTTP',
                    requestCount: Math.floor(Math.random() * 1000) + 100,
                    threatScore: Math.floor(Math.random() * 100),
                    severity: ['low', 'medium', 'high', 'critical'][Math.floor(Math.random() * 4)],
                    description: [
                        'Suspicious login attempts detected',
                        'High volume requests from single IP',
                        'Port scanning activity',
                        'Potential DDoS attack',
                        'Malware communication attempt'
                    ][Math.floor(Math.random() * 5)],
                    blocked: Math.random() > 0.3
                };
                setThreats(prev => [simulatedThreat, ...prev].slice(0, 100));
            }
        }, 5000);
        return () => clearInterval(interval);
    }, []);
    const navItems = [
        { id: 'dashboard', label: 'Dashboard', icon: Activity },
        { id: 'chat', label: 'AI Assistant', icon: Zap },
        { id: 'threats', label: 'Threat Analysis', icon: AlertTriangle },
        { id: 'status', label: 'System Status', icon: Lock },
    ];
    const systemHealth = {
        status: isConnected ? 'operational' : 'degraded',
        uptime: 99.9,
        activeConnections: isConnected ? 1 : 0,
        lastHeartbeat: Date.now(),
        services: {
            securityAgent: isConnected ? 'healthy' : 'degraded',
            threatIntelligence: 'healthy',
            aiProcessing: 'healthy',
            dataIngestion: 'healthy'
        }
    };
    return (<div className="flex h-screen bg-dashboard-bg">
      
      <Sidebar activeView={activeView} setActiveView={setActiveView} navItems={navItems} connectionStatus={connectionStatus}/>

      
      <div className="flex-1 flex flex-col overflow-hidden">
        
        <Header title="NetSentinel Security Operations Center" subtitle="AI-Powered Threat Detection & Response" systemHealth={systemHealth} metrics={metrics}/>

        
        <main className="flex-1 overflow-hidden">
          {activeView === 'dashboard' && (<Dashboard threats={threats} metrics={metrics} systemHealth={systemHealth}/>)}

          {activeView === 'chat' && (<ChatInterface isConnected={isConnected} sendMessage={sendMessage} threats={threats}/>)}

          {activeView === 'threats' && (<ThreatAnalysis threats={threats} metrics={metrics}/>)}

          {activeView === 'status' && (<SystemStatus systemHealth={systemHealth} connectionStatus={connectionStatus} metrics={metrics}/>)}
        </main>
      </div>
    </div>);
};
export default App;
//# sourceMappingURL=App.js.map
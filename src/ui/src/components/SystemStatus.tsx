import React from 'react';
import { CheckCircle, AlertTriangle, XCircle, Clock, Activity } from 'lucide-react';
import { SystemHealth, ConnectionStatus, ThreatMetrics } from '../types';
import { formatDistanceToNow } from 'date-fns';

interface SystemStatusProps {
  systemHealth: SystemHealth;
  connectionStatus: ConnectionStatus;
  metrics: ThreatMetrics;
}

const SystemStatus: React.FC<SystemStatusProps> = ({
  systemHealth,
  connectionStatus,
  metrics
}) => {
  const getServiceIcon = (status: string) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle className="w-5 h-5 text-green-400" />;
      case 'degraded':
        return <AlertTriangle className="w-5 h-5 text-amber-400" />;
      case 'down':
        return <XCircle className="w-5 h-5 text-red-400" />;
      default:
        return <Clock className="w-5 h-5 text-dashboard-muted" />;
    }
  };

  const getServiceStatusText = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'Operational';
      case 'degraded':
        return 'Degraded Performance';
      case 'down':
        return 'Service Unavailable';
      default:
        return 'Unknown';
    }
  };

  return (
    <div className="h-full overflow-y-auto p-6 space-y-6">
      <div className="card p-6">
        <h2 className="text-xl font-semibold text-dashboard-text mb-4">System Status</h2>
        <p className="text-dashboard-muted">
          Monitor the health and performance of all NetSentinel components.
        </p>
      </div>

      {/* Overall System Health */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-dashboard-text mb-4">Overall System Health</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-dashboard-text mb-2">
              {systemHealth.uptime.toFixed(2)}%
            </div>
            <div className="text-dashboard-muted">Uptime</div>
          </div>

          <div className="text-center">
            <div className="text-3xl font-bold text-dashboard-text mb-2">
              {systemHealth.activeConnections}
            </div>
            <div className="text-dashboard-muted">Active Connections</div>
          </div>

          <div className="text-center">
            <div className="text-3xl font-bold text-dashboard-text mb-2">
              {formatDistanceToNow(systemHealth.lastHeartbeat, { addSuffix: true })}
            </div>
            <div className="text-dashboard-muted">Last Heartbeat</div>
          </div>
        </div>

        <div className={`p-4 rounded-lg border ${
          systemHealth.status === 'operational'
            ? 'bg-green-900/20 border-green-700'
            : systemHealth.status === 'degraded'
            ? 'bg-amber-900/20 border-amber-700'
            : 'bg-red-900/20 border-red-700'
        }`}>
          <div className="flex items-center space-x-2">
            {systemHealth.status === 'operational' && <CheckCircle className="w-5 h-5 text-green-400" />}
            {systemHealth.status === 'degraded' && <AlertTriangle className="w-5 h-5 text-amber-400" />}
            {systemHealth.status === 'outage' && <XCircle className="w-5 h-5 text-red-400" />}
            <span className="font-medium capitalize">
              System Status: {systemHealth.status}
            </span>
          </div>
        </div>
      </div>

      {/* Service Status */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-dashboard-text mb-4">Service Status</h3>

        <div className="space-y-4">
          {Object.entries(systemHealth.services).map(([service, status]) => (
            <div key={service} className="flex items-center justify-between p-4 bg-dashboard-bg border border-dashboard-border rounded-lg">
              <div className="flex items-center space-x-3">
                {getServiceIcon(status)}
                <div>
                  <div className="font-medium text-dashboard-text capitalize">
                    {service.replace(/([A-Z])/g, ' $1').trim()}
                  </div>
                  <div className="text-sm text-dashboard-muted">
                    {getServiceStatusText(status)}
                  </div>
                </div>
              </div>

              <div className="text-right">
                <div className="text-sm text-dashboard-muted">Last checked</div>
                <div className="text-sm text-dashboard-text">
                  {formatDistanceToNow(Date.now(), { addSuffix: true })}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Connection Status */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-dashboard-text mb-4">Connection Status</h3>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-dashboard-bg border border-dashboard-border rounded-lg">
            <div className="flex items-center space-x-3">
              {connectionStatus.connected ? (
                <CheckCircle className="w-5 h-5 text-green-400" />
              ) : (
                <XCircle className="w-5 h-5 text-red-400" />
              )}
              <div>
                <div className="font-medium text-dashboard-text">
                  WebSocket Connection
                </div>
                <div className="text-sm text-dashboard-muted">
                  {connectionStatus.connected ? 'Connected to SecurityAgent' : 'Disconnected'}
                </div>
              </div>
            </div>

            <div className="text-right">
              {connectionStatus.latency && (
                <>
                  <div className="text-sm text-dashboard-muted">Latency</div>
                  <div className="text-sm text-dashboard-text">
                    {connectionStatus.latency}ms
                  </div>
                </>
              )}
            </div>
          </div>

          {connectionStatus.reconnectAttempts > 0 && (
            <div className="p-4 bg-amber-900/20 border border-amber-700 rounded-lg">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="w-5 h-5 text-amber-400" />
                <span className="text-amber-300">
                  Reconnection attempts: {connectionStatus.reconnectAttempts}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-dashboard-text mb-4">Performance Metrics</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-dashboard-bg border border-dashboard-border rounded-lg">
            <div className="flex items-center justify-center mb-2">
              <Activity className="w-6 h-6 text-blue-400" />
            </div>
            <div className="text-2xl font-bold text-dashboard-text mb-1">
              {metrics.eventsPerSecond}
            </div>
            <div className="text-sm text-dashboard-muted">Events/sec</div>
          </div>

          <div className="text-center p-4 bg-dashboard-bg border border-dashboard-border rounded-lg">
            <div className="flex items-center justify-center mb-2">
              <CheckCircle className="w-6 h-6 text-green-400" />
            </div>
            <div className="text-2xl font-bold text-dashboard-text mb-1">
              {metrics.totalEvents.toLocaleString()}
            </div>
            <div className="text-sm text-dashboard-muted">Total Events</div>
          </div>

          <div className="text-center p-4 bg-dashboard-bg border border-dashboard-border rounded-lg">
            <div className="flex items-center justify-center mb-2">
              <AlertTriangle className="w-6 h-6 text-red-400" />
            </div>
            <div className="text-2xl font-bold text-dashboard-text mb-1">
              {metrics.criticalAlerts}
            </div>
            <div className="text-sm text-dashboard-muted">Critical Alerts</div>
          </div>

          <div className="text-center p-4 bg-dashboard-bg border border-dashboard-border rounded-lg">
            <div className="flex items-center justify-center mb-2">
              <CheckCircle className="w-6 h-6 text-purple-400" />
            </div>
            <div className="text-2xl font-bold text-dashboard-text mb-1">
              {metrics.systemHealth.toFixed(1)}%
            </div>
            <div className="text-sm text-dashboard-muted">System Health</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemStatus;
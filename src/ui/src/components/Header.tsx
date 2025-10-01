import React from 'react';
import { Shield, Activity, AlertTriangle, TrendingUp, Clock } from 'lucide-react';
import { SystemHealth, ThreatMetrics } from '../types';
import { formatDistanceToNow } from 'date-fns';

interface HeaderProps {
  title: string;
  subtitle: string;
  systemHealth: SystemHealth;
  metrics: ThreatMetrics;
}

const Header: React.FC<HeaderProps> = ({ title, subtitle, systemHealth, metrics }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'operational':
        return 'text-green-400';
      case 'degraded':
        return 'text-amber-400';
      case 'outage':
        return 'text-red-400';
      default:
        return 'text-dashboard-muted';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'operational':
        return <Activity className="w-4 h-4" />;
      case 'degraded':
        return <AlertTriangle className="w-4 h-4" />;
      case 'outage':
        return <AlertTriangle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  return (
    <header className="bg-dashboard-panel border-b border-dashboard-border px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Left: Title and subtitle */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center security-glow">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-dashboard-text">{title}</h1>
              <p className="text-sm text-dashboard-muted">{subtitle}</p>
            </div>
          </div>
        </div>

        {/* Right: System status and key metrics */}
        <div className="flex items-center space-x-6">
          {/* Key Metrics */}
          <div className="hidden md:flex items-center space-x-4">
            <div className="text-right">
              <div className="text-lg font-semibold text-dashboard-text">
                {metrics.eventsPerSecond}
              </div>
              <div className="text-xs text-dashboard-muted">Events/sec</div>
            </div>

            <div className="text-right">
              <div className="text-lg font-semibold text-security-high">
                {metrics.criticalAlerts}
              </div>
              <div className="text-xs text-dashboard-muted">Critical</div>
            </div>

            <div className="text-right">
              <div className="text-lg font-semibold text-green-400">
                {metrics.blockedThreats}
              </div>
              <div className="text-xs text-dashboard-muted">Blocked</div>
            </div>
          </div>

          {/* System Status */}
          <div className="flex items-center space-x-3 px-4 py-2 bg-dashboard-bg rounded-lg border border-dashboard-border">
            <div className={`flex items-center space-x-2 ${getStatusColor(systemHealth.status)}`}>
              {getStatusIcon(systemHealth.status)}
              <span className="text-sm font-medium capitalize">
                {systemHealth.status}
              </span>
            </div>

            <div className="w-px h-6 bg-dashboard-border"></div>

            <div className="text-right">
              <div className="text-sm font-medium text-dashboard-text">
                {systemHealth.uptime.toFixed(1)}%
              </div>
              <div className="text-xs text-dashboard-muted">Uptime</div>
            </div>
          </div>

          {/* Last Update */}
          <div className="text-right">
            <div className="text-xs text-dashboard-muted">Last update</div>
            <div className="text-sm text-dashboard-text">
              {formatDistanceToNow(metrics.lastUpdate, { addSuffix: true })}
            </div>
          </div>
        </div>
      </div>

      {/* Alert Banner for Critical Issues */}
      {metrics.criticalAlerts > 0 && (
        <div className="mt-4 p-3 bg-red-900/20 border border-red-700 rounded-lg">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-red-400 animate-pulse" />
            <span className="text-red-300 font-medium">
              {metrics.criticalAlerts} critical alert{metrics.criticalAlerts !== 1 ? 's' : ''} require immediate attention
            </span>
          </div>
        </div>
      )}
      
      {/* Developer Credit */}
      <div className="px-8 py-2 text-sm text-gray-400">
        Developed by Christopher C. Parker
      </div>

      {/* System Health Issues */}
      {systemHealth.status !== 'operational' && (
        <div className="mt-4 p-3 bg-amber-900/20 border border-amber-700 rounded-lg">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            <span className="text-amber-300 font-medium">
              System operating in {systemHealth.status} mode
            </span>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
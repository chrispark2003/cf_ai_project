import React from 'react';
import { Shield, AlertTriangle, Activity, TrendingUp, Clock } from 'lucide-react';
import { ThreatMetrics, SystemHealth } from '../types';

interface SecurityMetricsProps {
  metrics: ThreatMetrics;
  systemHealth: SystemHealth;
}

const SecurityMetrics: React.FC<SecurityMetricsProps> = ({ metrics, systemHealth }) => {
  const metricCards = [
    {
      title: 'Total Events',
      value: metrics.totalEvents.toLocaleString(),
      icon: Activity,
      color: 'bg-blue-600',
      trend: '+12%',
      trendUp: true
    },
    {
      title: 'Blocked Threats',
      value: metrics.blockedThreats.toLocaleString(),
      icon: Shield,
      color: 'bg-green-600',
      trend: '+5%',
      trendUp: true
    },
    {
      title: 'Critical Alerts',
      value: metrics.criticalAlerts.toString(),
      icon: AlertTriangle,
      color: 'bg-red-600',
      trend: '-2%',
      trendUp: false
    },
    {
      title: 'System Health',
      value: `${systemHealth.uptime.toFixed(1)}%`,
      icon: TrendingUp,
      color: 'bg-purple-600',
      trend: '+0.1%',
      trendUp: true
    }
  ];

  return (
    <>
      {metricCards.map((card) => {
        const Icon = card.icon;
        return (
          <div key={card.title} className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-dashboard-muted mb-1">{card.title}</p>
                <p className="text-2xl font-bold text-dashboard-text">{card.value}</p>
                <div className="flex items-center mt-2">
                  <span className={`text-sm ${
                    card.trendUp ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {card.trend}
                  </span>
                  <span className="text-xs text-dashboard-muted ml-1">vs last hour</span>
                </div>
              </div>
              <div className={`w-12 h-12 ${card.color} rounded-lg flex items-center justify-center`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
};

export default SecurityMetrics;
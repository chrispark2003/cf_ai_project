import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { SecurityEvent } from '../types';

interface ThreatOverviewProps {
  threats: SecurityEvent[];
}

const ThreatOverview: React.FC<ThreatOverviewProps> = ({ threats }) => {
  const { severityData, protocolData, blockedData } = useMemo(() => {
    const severityCounts = { low: 0, medium: 0, high: 0, critical: 0 };
    const protocolCounts = { HTTP: 0, HTTPS: 0, TCP: 0, UDP: 0 };
    const blocked = threats.filter(t => t.blocked).length;

    threats.forEach(threat => {
      severityCounts[threat.severity]++;
      protocolCounts[threat.protocol]++;
    });

    const severityData = Object.entries(severityCounts).map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value,
      color: {
        low: '#10b981',
        medium: '#3b82f6',
        high: '#f59e0b',
        critical: '#ef4444'
      }[name]
    }));

    const protocolData = Object.entries(protocolCounts)
      .filter(([_, value]) => value > 0)
      .map(([name, value]) => ({
        name,
        value,
        color: {
          HTTP: '#8b5cf6',
          HTTPS: '#06b6d4',
          TCP: '#84cc16',
          UDP: '#f97316'
        }[name]
      }));

    const blockedData = [
      { name: 'Blocked', value: blocked, color: '#10b981' },
      { name: 'Allowed', value: threats.length - blocked, color: '#64748b' }
    ];

    return { severityData, protocolData, blockedData };
  }, [threats]);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      return (
        <div className="bg-dashboard-panel border border-dashboard-border rounded-lg p-3 shadow-lg">
          <p className="text-dashboard-text font-medium">{data.name}</p>
          <p className="text-dashboard-muted text-sm">{`Count: ${data.value}`}</p>
          <p className="text-dashboard-muted text-sm">
            {`${((data.value / threats.length) * 100).toFixed(1)}%`}
          </p>
        </div>
      );
    }
    return null;
  };

  const renderChart = (data: any[], title: string) => (
    <div className="mb-6">
      <h4 className="text-sm font-medium text-dashboard-text mb-3">{title}</h4>
      <ResponsiveContainer width="100%" height={120}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={30}
            outerRadius={50}
            paddingAngle={2}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>
      <div className="space-y-1">
        {data.map((entry, index) => (
          <div key={index} className="flex items-center justify-between text-xs">
            <div className="flex items-center space-x-2">
              <div
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              ></div>
              <span className="text-dashboard-muted">{entry.name}</span>
            </div>
            <span className="text-dashboard-text font-medium">{entry.value}</span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="card p-6">
      <h3 className="text-lg font-semibold text-dashboard-text mb-6">Threat Overview</h3>

      {threats.length === 0 ? (
        <div className="text-center py-8">
          <div className="text-dashboard-muted">No threats detected</div>
          <div className="text-xs text-dashboard-muted mt-1">
            System is operating normally
          </div>
        </div>
      ) : (
        <>
          {renderChart(severityData, 'By Severity')}
          {renderChart(protocolData, 'By Protocol')}
          {renderChart(blockedData, 'Action Taken')}
        </>
      )}
    </div>
  );
};

export default ThreatOverview;
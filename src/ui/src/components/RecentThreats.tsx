import React, { useState } from 'react';
import { AlertTriangle, Shield, Clock, MapPin, ExternalLink } from 'lucide-react';
import { SecurityEvent } from '../types';
import { formatDistanceToNow } from 'date-fns';

interface RecentThreatsProps {
  threats: SecurityEvent[];
}

const RecentThreats: React.FC<RecentThreatsProps> = ({ threats }) => {
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');
  const [selectedProtocol, setSelectedProtocol] = useState<string>('all');

  const filteredThreats = threats
    .filter(threat => selectedSeverity === 'all' || threat.severity === selectedSeverity)
    .filter(threat => selectedProtocol === 'all' || threat.protocol === selectedProtocol)
    .slice(0, 20); // Show latest 20

  const getSeverityBadge = (severity: SecurityEvent['severity']) => {
    const badges = {
      low: 'threat-low',
      medium: 'threat-medium',
      high: 'threat-high',
      critical: 'threat-critical'
    };
    return badges[severity];
  };

  const getSeverityIcon = (severity: SecurityEvent['severity']) => {
    if (severity === 'critical' || severity === 'high') {
      return <AlertTriangle className="w-4 h-4" />;
    }
    return <Shield className="w-4 h-4" />;
  };

  const getProtocolColor = (protocol: SecurityEvent['protocol']) => {
    const colors = {
      HTTP: 'text-purple-400',
      HTTPS: 'text-cyan-400',
      TCP: 'text-green-400',
      UDP: 'text-orange-400'
    };
    return colors[protocol] || 'text-dashboard-muted';
  };

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-dashboard-text">Recent Threats</h3>

        {/* Filters */}
        <div className="flex items-center space-x-4">
          <select
            value={selectedSeverity}
            onChange={(e) => setSelectedSeverity(e.target.value)}
            className="bg-dashboard-panel border border-dashboard-border rounded px-3 py-1 text-sm text-dashboard-text focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="all">All Severities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          <select
            value={selectedProtocol}
            onChange={(e) => setSelectedProtocol(e.target.value)}
            className="bg-dashboard-panel border border-dashboard-border rounded px-3 py-1 text-sm text-dashboard-text focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="all">All Protocols</option>
            <option value="HTTP">HTTP</option>
            <option value="HTTPS">HTTPS</option>
            <option value="TCP">TCP</option>
            <option value="UDP">UDP</option>
          </select>
        </div>
      </div>

      {filteredThreats.length === 0 ? (
        <div className="text-center py-8">
          <div className="text-dashboard-muted">No threats match the current filters</div>
          <div className="text-xs text-dashboard-muted mt-1">
            Try adjusting your filters to see more results
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredThreats.map((threat) => (
            <div
              key={threat.id}
              className="flex items-center justify-between p-4 bg-dashboard-bg border border-dashboard-border rounded-lg hover:border-primary-500 transition-colors cursor-pointer"
            >
              <div className="flex items-center space-x-4 flex-1">
                {/* Severity indicator */}
                <div className={`flex items-center space-x-2 ${getSeverityBadge(threat.severity)}`}>
                  {getSeverityIcon(threat.severity)}
                </div>

                {/* Threat details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-3 mb-1">
                    <h4 className="text-sm font-medium text-dashboard-text truncate">
                      {threat.description}
                    </h4>
                    <span className={getSeverityBadge(threat.severity)}>
                      {threat.severity.toUpperCase()}
                    </span>
                    {threat.blocked && (
                      <span className="px-2 py-1 bg-green-900/50 text-green-300 text-xs rounded">
                        BLOCKED
                      </span>
                    )}
                  </div>

                  <div className="flex items-center space-x-4 text-xs text-dashboard-muted">
                    <div className="flex items-center space-x-1">
                      <MapPin className="w-3 h-3" />
                      <span>{threat.sourceIP}</span>
                    </div>
                    <div className={`font-mono ${getProtocolColor(threat.protocol)}`}>
                      {threat.protocol}
                    </div>
                    <div className="flex items-center space-x-1">
                      <Clock className="w-3 h-3" />
                      <span>{formatDistanceToNow(threat.timestamp, { addSuffix: true })}</span>
                    </div>
                    <div>
                      Score: <span className="font-medium">{threat.threatScore}</span>/100
                    </div>
                    <div>
                      Requests: <span className="font-medium">{threat.requestCount.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                {/* Action button */}
                <button className="flex items-center space-x-1 px-3 py-1 bg-primary-600 text-white text-xs rounded hover:bg-primary-700 transition-colors">
                  <ExternalLink className="w-3 h-3" />
                  <span>Investigate</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Footer with summary */}
      <div className="mt-6 pt-4 border-t border-dashboard-border">
        <div className="flex items-center justify-between text-sm">
          <div className="text-dashboard-muted">
            Showing {filteredThreats.length} of {threats.length} threats
          </div>
          <div className="flex items-center space-x-4 text-dashboard-muted">
            <div>
              Critical: <span className="text-red-400 font-medium">
                {threats.filter(t => t.severity === 'critical').length}
              </span>
            </div>
            <div>
              Blocked: <span className="text-green-400 font-medium">
                {threats.filter(t => t.blocked).length}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecentThreats;
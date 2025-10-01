import React from 'react';
import { LucideIcon, Wifi, WifiOff, Circle } from 'lucide-react';
import { ConnectionStatus } from '../types';

type ActiveView = 'dashboard' | 'chat' | 'threats' | 'status';

interface NavItem {
  id: ActiveView;
  label: string;
  icon: LucideIcon;
}

interface SidebarProps {
  activeView: ActiveView;
  setActiveView: (view: ActiveView) => void;
  navItems: NavItem[];
  connectionStatus: ConnectionStatus;
}

const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  setActiveView,
  navItems,
  connectionStatus
}) => {
  const getConnectionIcon = () => {
    if (connectionStatus.connected) {
      return <Wifi className="w-4 h-4 text-green-400" />;
    }
    return <WifiOff className="w-4 h-4 text-red-400" />;
  };

  const getLatencyColor = (latency?: number) => {
    if (!latency) return 'text-dashboard-muted';
    if (latency < 100) return 'text-green-400';
    if (latency < 300) return 'text-amber-400';
    return 'text-red-400';
  };

  return (
    <aside className="w-64 bg-dashboard-panel border-r border-dashboard-border flex flex-col">
      {/* Logo and Brand */}
      <div className="p-6 border-b border-dashboard-border">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">NS</span>
          </div>
          <div>
            <div className="font-bold text-dashboard-text">NetSentinel</div>
            <div className="text-xs text-dashboard-muted">Security Operations</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;

            return (
              <li key={item.id}>
                <button
                  onClick={() => setActiveView(item.id)}
                  className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-primary-600 text-white'
                      : 'text-dashboard-muted hover:text-dashboard-text hover:bg-dashboard-bg'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>

                  {/* Notification badges */}
                  {item.id === 'threats' && (
                    <span className="ml-auto w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                  )}
                  {item.id === 'chat' && (
                    <Circle className="ml-auto w-2 h-2 text-green-400 fill-current" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Connection Status */}
      <div className="p-4 border-t border-dashboard-border">
        <div className="space-y-3">
          {/* Connection indicator */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {getConnectionIcon()}
              <span className="text-sm text-dashboard-muted">
                {connectionStatus.connected ? 'Connected' : 'Disconnected'}
              </span>
            </div>

            {connectionStatus.latency && (
              <span className={`text-xs ${getLatencyColor(connectionStatus.latency)}`}>
                {connectionStatus.latency}ms
              </span>
            )}
          </div>

          {/* Reconnection attempts */}
          {connectionStatus.reconnectAttempts > 0 && !connectionStatus.connected && (
            <div className="text-xs text-amber-400">
              Reconnect attempts: {connectionStatus.reconnectAttempts}
            </div>
          )}

          {/* Last connected time */}
          {connectionStatus.lastConnected && !connectionStatus.connected && (
            <div className="text-xs text-dashboard-muted">
              Last connected: {new Date(connectionStatus.lastConnected).toLocaleTimeString()}
            </div>
          )}

          {/* System status indicators */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-dashboard-border">
            <div className="flex items-center space-x-1">
              <Circle className="w-2 h-2 text-green-400 fill-current" />
              <span className="text-xs text-dashboard-muted">AI</span>
            </div>
            <div className="flex items-center space-x-1">
              <Circle className="w-2 h-2 text-green-400 fill-current" />
              <span className="text-xs text-dashboard-muted">DB</span>
            </div>
            <div className="flex items-center space-x-1">
              <Circle className="w-2 h-2 text-green-400 fill-current" />
              <span className="text-xs text-dashboard-muted">Intel</span>
            </div>
            <div className="flex items-center space-x-1">
              <Circle className={`w-2 h-2 fill-current ${
                connectionStatus.connected ? 'text-green-400' : 'text-red-400'
              }`} />
              <span className="text-xs text-dashboard-muted">Agent</span>
            </div>
          </div>
        </div>
      </div>

      {/* Version info */}
      <div className="p-4 border-t border-dashboard-border">
        <div className="text-xs text-dashboard-muted">
          <div>NetSentinel v1.0.0</div>
          <div>Cloudflare Workers</div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
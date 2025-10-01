import React from 'react';
import { SystemHealth, ConnectionStatus, ThreatMetrics } from '../types';
interface SystemStatusProps {
    systemHealth: SystemHealth;
    connectionStatus: ConnectionStatus;
    metrics: ThreatMetrics;
}
declare const SystemStatus: React.FC<SystemStatusProps>;
export default SystemStatus;
//# sourceMappingURL=SystemStatus.d.ts.map
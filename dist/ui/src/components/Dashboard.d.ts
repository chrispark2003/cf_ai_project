import React from 'react';
import { SecurityEvent, ThreatMetrics, SystemHealth } from '../types';
interface DashboardProps {
    threats: SecurityEvent[];
    metrics: ThreatMetrics;
    systemHealth: SystemHealth;
}
declare const Dashboard: React.FC<DashboardProps>;
export default Dashboard;
//# sourceMappingURL=Dashboard.d.ts.map
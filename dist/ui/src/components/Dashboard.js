import React from 'react';
import ThreatOverview from './ThreatOverview';
import ThreatChart from './ThreatChart';
import RecentThreats from './RecentThreats';
import SecurityMetrics from './SecurityMetrics';
const Dashboard = ({ threats, metrics, systemHealth }) => {
    return (<div className="h-full overflow-y-auto p-6 space-y-6">
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <SecurityMetrics metrics={metrics} systemHealth={systemHealth}/>
      </div>

      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ThreatChart threats={threats}/>
        </div>
        <div>
          <ThreatOverview threats={threats}/>
        </div>
      </div>

      
      <div>
        <RecentThreats threats={threats}/>
      </div>
    </div>);
};
export default Dashboard;
//# sourceMappingURL=Dashboard.js.map
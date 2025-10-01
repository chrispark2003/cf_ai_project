import React from 'react';
import RecentThreats from './RecentThreats';
import ThreatChart from './ThreatChart';
const ThreatAnalysis = ({ threats, metrics }) => {
    return (<div className="h-full overflow-y-auto p-6 space-y-6">
      <div className="card p-6">
        <h2 className="text-xl font-semibold text-dashboard-text mb-4">Threat Analysis</h2>
        <p className="text-dashboard-muted">
          Comprehensive analysis of security threats, patterns, and mitigation effectiveness.
        </p>
      </div>

      <ThreatChart threats={threats}/>
      <RecentThreats threats={threats}/>
    </div>);
};
export default ThreatAnalysis;
//# sourceMappingURL=ThreatAnalysis.js.map
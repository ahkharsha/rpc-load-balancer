import React, { useState } from 'react';
import { SystemConfig, RoutingStrategy } from '../types';
import { Settings, SyncAlt, Shield } from '@mui/icons-material';

interface SystemSettingsProps {
  config: SystemConfig;
  onUpdateRouting: (strategy: RoutingStrategy) => Promise<void>;
  onUpdateThreshold: (threshold: number) => Promise<void>;
}

export const SystemSettings: React.FC<SystemSettingsProps> = ({ config, onUpdateRouting, onUpdateThreshold }) => {
  const [threshold, setThreshold] = useState(config.circuitBreaker.failureThreshold);

  return (
    <div className="bg-[#161B22] p-6 rounded-lg border border-gray-700">
      <h2 className="text-xl font-semibold text-white mb-4 flex items-center"><Settings className="mr-2 text-cyan-400" /> System Controls</h2>
      <div className="space-y-4">
        {/* Routing Strategy */}
        <div className="flex items-center justify-between">
          <label className="text-gray-300 flex items-center"><SyncAlt className="mr-2 text-gray-500"/> Routing Strategy</label>
          <div className="flex rounded-md bg-[#0D1117] border border-gray-600 p-1">
            <button onClick={() => onUpdateRouting('ROUND_ROBIN')} className={`px-3 py-1 text-sm rounded ${config.routingStrategy === 'ROUND_ROBIN' ? 'bg-cyan-500 text-black font-semibold' : 'text-gray-400 hover:bg-gray-700'}`}>Round Robin</button>
            <button onClick={() => onUpdateRouting('WEIGHTED')} className={`px-3 py-1 text-sm rounded ${config.routingStrategy === 'WEIGHTED' ? 'bg-cyan-500 text-black font-semibold' : 'text-gray-400 hover:bg-gray-700'}`}>Weighted</button>
          </div>
        </div>
        {/* Circuit Breaker Threshold */}
        <div className="flex items-center justify-between">
           <label htmlFor="threshold" className="text-gray-300 flex items-center"><Shield className="mr-2 text-gray-500"/> Failure Threshold</label>
           <div className="flex items-center space-x-2">
             <input
               type="number"
               id="threshold"
               value={threshold}
               onChange={(e) => setThreshold(Number(e.target.value))}
               className="w-20 bg-[#0D1117] border border-gray-600 rounded-md p-1 text-center"
             />
             <button onClick={() => onUpdateThreshold(threshold)} className="px-3 py-1 text-sm bg-cyan-600 hover:bg-cyan-500 rounded text-white font-semibold">Set</button>
           </div>
        </div>
      </div>
    </div>
  );
};
'use client';

import React, { useEffect, useState, useCallback } from 'react';
import * as api from '../services/api';
import { Provider, SystemConfig, ApiError, RoutingStrategy } from '../types';
import { StatCard } from '../components/StatCard';
import { SystemSettings } from '../components/SystemSettings';
import { ErrorLog } from '../components/ErrorLog';
import { Modal } from '../components/Modal';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';
import { Storage, CloudQueue, Speed, AllInclusive, GitHub, Dns, AddCircleOutline, PowerSettingsNew, CheckCircle, Warning, Delete, Edit } from '@mui/icons-material';

const COLORS = ['#00C4FF', '#007BFF', '#8A2BE2', '#39FF14']; // Cyan, Blue, Purple, Green

// --- Main Page Component ---
export default function DashboardPage() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [config, setConfig] = useState<SystemConfig | null>(null);
  const [errors, setErrors] = useState<ApiError[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isActionLoading, setActionLoading] = useState(false);
  const [isModalOpen, setModalOpen] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [providersData, configData, errorsData] = await Promise.all([
        api.getProviders(),
        api.getSystemConfig(),
        api.getErrors(),
      ]);
      setProviders(providersData);
      setConfig(configData);
      setErrors(errorsData);
    } catch (error) {
      console.error("Failed to fetch initial data:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const intervalId = setInterval(fetchData, 3000);
    return () => clearInterval(intervalId);
  }, [fetchData]);

  const handleApiAction = async (action: () => Promise<any>) => {
    setActionLoading(true);
    try {
      await action();
      await fetchData(); // Refresh all data after action
    } catch (error) {
      console.error("API action failed:", error);
    } finally {
      setActionLoading(false);
    }
  };
  
  // --- Render ---
  if (isLoading || !config) {
    return <div className="min-h-screen bg-[#0D1117] flex justify-center items-center text-white">Loading System Dashboard...</div>;
  }
  
  const activeProviders = providers.filter(p => p.circuitState === 'CLOSED').length;
  const totalSuccess = providers.reduce((sum, p) => sum + p.stats.successCount, 0);
  const totalFailure = providers.reduce((sum, p) => sum + p.stats.failureCount, 0);
  const successRate = totalSuccess + totalFailure > 0 ? ((totalSuccess / (totalSuccess + totalFailure)) * 100).toFixed(1) : '100.0';

  return (
    <main className="min-h-screen bg-[#0D1117] text-gray-300 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center">
              <AllInclusive className="mr-3 text-cyan-400" style={{ fontSize: '2.5rem' }}/>
              RPC Load Balancer Dashboard
            </h1>
            <p className="text-gray-400">Live operational overview of the provider network.</p>
          </div>
          <button onClick={() => setModalOpen(true)} className="flex items-center bg-cyan-600 hover:bg-cyan-500 text-white font-semibold px-4 py-2 rounded-md transition-colors">
            <AddCircleOutline className="mr-2"/> Add Provider
          </button>
        </header>

        {/* --- Global Stats --- */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard title="Total Requests (All time)" value={totalSuccess + totalFailure} icon={<CloudQueue fontSize="large"/>} />
          <StatCard title="Overall Success Rate" value={`${successRate}%`} icon={<Speed fontSize="large"/>} />
          <StatCard title="Cache Hit Rate" value="-%" icon={<Storage fontSize="large"/>} />
          <StatCard title="Active Providers" value={`${activeProviders} / ${providers.length}`} icon={<Dns fontSize="large"/>} />
        </div>

        {/* --- Main Content Grid --- */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Providers & Settings */}
          <div className="lg:col-span-2 space-y-8">
            <ProviderList providers={providers} onApiAction={handleApiAction} config={config} />
            <SystemSettings 
              config={config} 
              onUpdateRouting={(strategy) => handleApiAction(() => api.updateRoutingStrategy(strategy))}
              onUpdateThreshold={(threshold) => handleApiAction(() => api.updateCircuitBreakerThreshold(threshold))}
            />
          </div>

          {/* Right Column: Errors & Charts */}
          <div className="space-y-8">
            <ErrorLog errors={errors} />
            <div className="bg-[#161B22] p-6 rounded-lg border border-gray-700">
              <h2 className="text-xl font-semibold text-white mb-4">Success vs. Failure</h2>
                <div style={{ width: '100%', height: 200 }}>
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie data={[{ name: 'Success', value: totalSuccess }, { name: 'Failure', value: totalFailure }]} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                        <Cell key="cell-0" fill="#28A745" />
                        <Cell key="cell-1" fill="#DC3545" />
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: '#161B22', border: '1px solid #334155' }}/>
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

        {isActionLoading && <div className="fixed top-4 right-4 bg-blue-500 text-white px-4 py-2 rounded-md animate-pulse">Processing...</div>}

        <Modal isOpen={isModalOpen} onClose={() => setModalOpen(false)} title="Add New RPC Provider">
          {/* Add Provider Form would go here */}
          <p>Form UI to be implemented.</p>
        </Modal>

        {/* --- Footer --- */}
        <footer className="mt-12 text-center text-gray-500 text-sm border-t border-gray-800 pt-8">
          <p className="font-mono text-gray-400">
            Built by <span className="text-cyan-400 font-semibold">A Harsha Kumar</span> (22BCE1728)
          </p>
          <p className="text-xs text-gray-600 tracking-wider">Vellore Institute of Technology, Chennai</p>
          <a 
            href="https://github.com/ahkharsha/luganodes-lb-assignment/" 
            target="_blank" 
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center px-4 py-2 border border-gray-700 text-sm font-medium rounded-md text-gray-300 bg-[#161B22] hover:border-cyan-400 hover:text-white transition-colors duration-300 group"
          >
            <GitHub className="mr-2 h-5 w-5 text-gray-400 group-hover:text-white transition-colors" />
            View Source on GitHub
          </a>
        </footer>
      </div>
    </main>
  );
}

// --- Provider List Sub-Component (for clarity) ---
interface ProviderListProps {
  providers: Provider[];
  onApiAction: (action: () => Promise<any>) => void;
  config: SystemConfig;
}

const ProviderList: React.FC<ProviderListProps> = ({ providers, onApiAction, config }) => {
  const handleToggle = (provider: Provider) => {
    const isEnabled = provider.circuitState !== 'OPEN';
    onApiAction(() => api.toggleProvider(provider.id, !isEnabled));
  };
  
  const handleRemove = (id: string) => {
    if (window.confirm(`Are you sure you want to remove provider "${id}"?`)) {
      onApiAction(() => api.removeProvider(id));
    }
  };

  const handleWeightChange = (id: string, newWeight: string) => {
    const weight = parseInt(newWeight, 10);
    if (!isNaN(weight) && weight >= 0) {
      onApiAction(() => api.updateProviderWeight(id, weight));
    }
  };

  return (
    <div className="bg-[#161B22] p-6 rounded-lg border border-gray-700">
      <h2 className="text-xl font-semibold text-white mb-4 flex items-center"><Dns className="mr-2 text-cyan-400" /> RPC Providers</h2>
      <div className="space-y-3">
        {providers.map((p) => (
          <div key={p.id} className="p-3 bg-[#0D1117] rounded-md border border-gray-700">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                {p.status === 'healthy' ? <CheckCircle className="text-green-500" /> : <Warning className="text-yellow-500" />}
                <span className="ml-3 font-mono text-white text-lg">{p.id}</span>
              </div>
              <div className="flex items-center space-x-3">
                <span className={`text-xs font-mono px-2 py-1 rounded-full ${p.circuitState === 'CLOSED' ? 'bg-green-900 text-green-300' : p.circuitState === 'HALF_OPEN' ? 'bg-yellow-900 text-yellow-300' : 'bg-red-900 text-red-300'}`}>
                  {p.circuitState}
                </span>
                <button onClick={() => handleToggle(p)} title={p.circuitState === 'OPEN' ? 'Enable' : 'Disable'}><PowerSettingsNew className="text-gray-400 hover:text-white"/></button>
                <button onClick={() => handleRemove(p.id)} title="Remove"><Delete className="text-gray-400 hover:text-red-500"/></button>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-gray-800 flex items-center justify-between">
              <div className="text-xs text-gray-400">
                Success: <span className="text-green-400 font-semibold">{p.stats.successCount}</span> / 
                Fail: <span className="text-red-400 font-semibold">{p.stats.failureCount}</span>
              </div>
              {config.routingStrategy === 'WEIGHTED' && (
                <div className="flex items-center space-x-2">
                  <label htmlFor={`weight-${p.id}`} className="text-xs text-gray-400">Weight:</label>
                  <input
                    type="number"
                    id={`weight-${p.id}`}
                    defaultValue={p.weight}
                    onBlur={(e) => handleWeightChange(p.id, e.target.value)}
                    className="w-20 bg-[#161B22] border border-gray-600 rounded-md p-1 text-center text-white"
                  />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
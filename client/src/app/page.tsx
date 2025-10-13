// client/src/app/page.tsx
'use client';

import { useEffect, useState, useCallback } from 'react';
import { getProviders } from '../services/api';
import { Provider } from '../types';
import { StatCard } from '../components/StatCard';
import { ProviderList } from '../components/ProviderList';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Storage, CloudQueue, Speed, AllInclusive, GitHub, Dns } from '@mui/icons-material';

const COLORS = ['#00C4FF', '#007BFF', '#8A2BE2', '#39FF14'];

export default function DashboardPage() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const providerData = await getProviders();
      setProviders(providerData);
    } catch (error) {
      console.error("Failed to fetch provider data:", error);
    } finally {
      if (isLoading) setIsLoading(false);
    }
  }, [isLoading]);

  useEffect(() => {
    fetchData();
    const intervalId = setInterval(fetchData, 3000);
    return () => clearInterval(intervalId);
  }, [fetchData]);
  
  const activeProviders = providers.filter(p => p.circuitState === 'CLOSED' || p.circuitState === 'HALF_OPEN').length;

  return (
    <main className="min-h-screen bg-[#0D1117] text-gray-300 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-white flex items-center">
            <AllInclusive className="mr-3 text-cyan-400" style={{ fontSize: '2.5rem' }}/>
            RPC Load Balancer Dashboard
          </h1>
          <p className="text-gray-400">
            Live operational overview of the provider network.
          </p>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard title="Total Requests" value="-" icon={<CloudQueue fontSize="large"/>} />
          <StatCard title="Avg. Latency" value="- ms" icon={<Speed fontSize="large"/>} />
          <StatCard title="Cache Hit Rate" value="-%" icon={<Storage fontSize="large"/>} />
          <StatCard title="Active Providers" value={`${activeProviders} / ${providers.length}`} icon={<Dns fontSize="large"/>} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <ProviderList providers={providers} onUpdate={fetchData} />
          </div>

          <div className="bg-[#161B22] p-6 rounded-lg border border-gray-700">
            <h2 className="text-xl font-semibold text-white mb-4">Weighted Distribution</h2>
            <div style={{ width: '100%', height: 300 }}>
              <ResponsiveContainer>
                <BarChart data={providers} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                  <XAxis type="number" hide />
                  <YAxis type="category" dataKey="id" stroke="#9CA3AF" tick={{ fill: '#E6EDF3' }} width={80} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: 'rgba(100, 116, 139, 0.1)' }} contentStyle={{ backgroundColor: '#161B22', border: '1px solid #334155', borderRadius: '0.5rem' }}/>
                  <Bar dataKey="weight" barSize={20} radius={[0, 10, 10, 0]}>
                    {providers.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <footer className="mt-12 text-center text-gray-500 text-sm border-t border-gray-800 pt-8">
            <p className="font-mono text-gray-400">
              Built by <span className="text-cyan-400">A Harsha Kumar</span> (22BCE1728)
            </p>
            <p className="text-xs text-gray-600">Vellore Institute of Technology, Chennai</p>
            <a 
              href="https://github.com/ahkharsha/luganodes-lb-assignment/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center px-4 py-2 border border-gray-600 text-sm font-medium rounded-md text-gray-300 bg-gray-800 hover:bg-gray-700 hover:text-white transition-colors"
            >
              <GitHub className="mr-2 -ml-1 h-5 w-5" />
              View Source on GitHub
            </a>
        </footer>
      </div>
    </main>
  );
}
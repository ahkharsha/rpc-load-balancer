'use client';
import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import * as api from '../services/api';
import { Provider, SystemConfig, ApiError, CacheStats } from '../types';
import { StatCard } from '../components/ui/StatCard';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend, PieLabelRenderProps } from 'recharts';
import { Dns, CloudQueue, Storage, CheckCircle, Error, GitHub, Warning } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { CustomTooltip } from '../components/ui/CustomTooltip';

const COLORS = ['#00C4FF', '#007BFF', '#8A2BE2', '#39FF14'];

const ProviderStatusList = ({ providers }: { providers: Provider[] }) => {
  return (
    <div className="lg:col-span-3 bg-[#161B22] p-6 rounded-lg border border-gray-800">
      <h2 className="text-xl font-semibold text-white mb-4">Provider Status</h2>
      <div className="space-y-3">
        {providers.length > 0 ? providers.map(provider => (
          <div key={provider.id} className="flex items-center justify-between p-3 bg-[#0D1117] rounded-md border border-gray-700">
            <div className="flex items-center">
              {provider.status === 'healthy' ? <CheckCircle className="text-green-500" /> : <Warning className="text-yellow-500" />}
              <span className="ml-3 font-mono text-white">{provider.id}</span>
            </div>
            <span className={`text-xs font-mono px-2 py-1 rounded-full ${
              provider.circuitState === 'CLOSED' ? 'bg-green-900 text-green-300' : 
              provider.circuitState === 'HALF_OPEN' ? 'bg-yellow-900 text-yellow-300' : 'bg-red-900 text-red-300'
            }`}>
              {provider.circuitState}
            </span>
          </div>
        )) : <p className="text-gray-500 text-center py-4">No providers configured.</p>}
      </div>
    </div>
  )
};

export default function DashboardPage() {
  const [data, setData] = useState<{ providers: Provider[], config: SystemConfig | null, errors: ApiError[], cache: CacheStats | null }>({ providers: [], config: null, errors: [], cache: null });
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [providersData, configData, errorsData, cacheData] = await Promise.all([
        api.getProviders(),
        api.getSystemConfig(),
        api.getErrors(),
        api.getCacheStats()
      ]);
      setData({ providers: providersData, config: configData, errors: errorsData, cache: cacheData });
    } catch (error) { console.error("Failed to fetch dashboard data:", error); }
    finally { setIsLoading(false); }
  }, []);

  useEffect(() => {
    fetchData(); // Fetch immediately on mount
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, [fetchData]);

  if (isLoading || !data.config) return <div className="p-8 text-center text-gray-400">Loading Dashboard...</div>;

  const { providers, config, errors, cache } = data;
  const activeProviders = providers.filter(p => p.circuitState === 'CLOSED').length;
  const totalSuccess = providers.reduce((sum, p) => sum + (p.stats?.successCount || 0), 0);
  const totalFailure = providers.reduce((sum, p) => sum + (p.stats?.failureCount || 0), 0);
  const successRate = totalSuccess + totalFailure > 0 ? ((totalSuccess / (totalSuccess + totalFailure)) * 100).toFixed(1) : '100.0';
  const cacheHitRate = cache ? (cache.hitRate * 100).toFixed(1) : '0.0';

  return (
    <motion.div 
      className="p-8"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <h1 className="text-3xl font-bold text-white mb-6">System Overview</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Link href="/providers"><StatCard title="Active Providers" value={`${activeProviders} / ${providers.length}`} icon={<Dns />} /></Link>
        <Link href="/stats"><StatCard title="Total Requests" value={totalSuccess + totalFailure} icon={<CloudQueue />} /></Link>
        <Link href="/cache"><StatCard title="Cache Hit Rate" value={`${cacheHitRate}%`} icon={<Storage />} /></Link>
        <Link href="/errors"><StatCard title="Recent Errors" value={errors.length} icon={<Error />} /></Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <ProviderStatusList providers={providers} />
        <div className="lg:col-span-2 bg-[#161B22] p-6 rounded-lg border border-gray-800">
          <h2 className="text-xl font-semibold text-white mb-4">Success vs. Failure</h2>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={[{ name: 'Success', value: totalSuccess }, { name: 'Failure', value: totalFailure }]} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} labelLine={false} label={({ percent }: PieLabelRenderProps) => `${(Number(percent ?? 0) * 100).toFixed(0)}%`}>
                  <Cell key="cell-0" fill="#28A745" />
                  <Cell key="cell-1" fill="#DC3545" />
                </Pie>
                <Tooltip content={<CustomTooltip />}/>
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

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
    </motion.div>
  );
}

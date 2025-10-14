// client/src/app/stats/page.tsx
'use client';
import React, { useEffect, useState, useCallback } from 'react';
import * as api from '../../services/api';
import { RequestStats } from '../../types';
import { BarChart as BarChartIcon } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { CustomTooltip } from '../../components/ui/CustomTooltip'; // Import the new component

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export default function RequestStatsPage() {
  const [stats, setStats] = useState<RequestStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      setStats(await api.getRequestStats());
    } catch (error) { console.error("Failed to fetch request stats:", error); }
    finally { setIsLoading(false); }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 3000); // Refresh every 3 seconds
    return () => clearInterval(interval);
  }, [fetchData]);

  if (isLoading || !stats) {
    return <div className="p-8 text-center text-gray-400">Loading Request Statistics...</div>;
  }
  
  const data = Object.entries(stats).map(([method, count]) => ({ method, count })).sort((a,b) => b.count - a.count);
  const totalRequests = data.reduce((sum, item) => sum + item.count, 0);

  return (
    <motion.div
      className="p-8"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <h1 className="text-3xl font-bold text-white mb-2 flex items-center">
        <BarChartIcon className="mr-3 text-cyan-400" /> Request Statistics
      </h1>
      <p className="text-gray-400 mb-6">Total Requests Processed: <span className="text-white font-bold">{totalRequests}</span></p>

      <div className="bg-[#161B22] p-6 rounded-lg border border-gray-700">
        <h2 className="text-xl font-semibold text-white mb-4">Requests by RPC Method</h2>
        <div style={{ width: '100%', height: 500 }}>
          <ResponsiveContainer>
            <BarChart data={data} layout="vertical" margin={{ top: 5, right: 30, left: 100, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#30363d" />
              <XAxis type="number" stroke="#9ca3af" />
              <YAxis type="category" dataKey="method" stroke="#9ca3af" width={180} />
              <Tooltip
                cursor={{ fill: 'rgba(100, 116, 139, 0.1)' }}
                content={<CustomTooltip />}
              />
              <Bar dataKey="count" name="Count" barSize={25}>
                 {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  );
}
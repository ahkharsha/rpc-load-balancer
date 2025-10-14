// client/src/app/cache/page.tsx
'use client';
import React, { useEffect, useState, useCallback } from 'react';
import * as api from '../../services/api';
import { CacheStats } from '../../types';
import { Storage, CheckCircle, Close } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

const COLORS = ['#00C4FF', '#FF8042'];

export default function CacheStatsPage() {
  const [stats, setStats] = useState<CacheStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      setStats(await api.getCacheStats());
    } catch (error) { console.error("Failed to fetch cache stats:", error); }
    finally { setIsLoading(false); }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 3000); // Refresh every 3 seconds
    return () => clearInterval(interval);
  }, [fetchData]);

  if (isLoading || !stats) {
    return <div className="p-8 text-center text-gray-400">Loading Cache Statistics...</div>;
  }

  const data = [
    { name: 'Cache Hits', value: stats.hits },
    { name: 'Cache Misses', value: stats.misses },
  ];

  const total = stats.hits + stats.misses;

  return (
    <motion.div
      className="p-8"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <h1 className="text-3xl font-bold text-white mb-6 flex items-center">
        <Storage className="mr-3 text-cyan-400" /> Cache Performance
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-[#161B22] p-6 rounded-lg border border-gray-700">
          <h3 className="text-gray-400 flex items-center"><CheckCircle className="mr-2 text-green-500" /> Cache Hits</h3>
          <p className="text-4xl font-bold text-white mt-2">{stats.hits}</p>
        </div>
        <div className="bg-[#161B22] p-6 rounded-lg border border-gray-700">
          <h3 className="text-gray-400 flex items-center"><Close className="mr-2 text-red-500" /> Cache Misses</h3>
          <p className="text-4xl font-bold text-white mt-2">{stats.misses}</p>
        </div>
        <div className="bg-[#161B22] p-6 rounded-lg border border-gray-700">
          <h3 className="text-gray-400">Hit Rate</h3>
          <p className="text-4xl font-bold text-cyan-400 mt-2">{(stats.hitRate * 100).toFixed(2)}%</p>
        </div>
      </div>

      <div className="bg-[#161B22] p-6 rounded-lg border border-gray-700">
        <h2 className="text-xl font-semibold text-white mb-4">Hit vs. Miss Distribution</h2>
        <div style={{ width: '100%', height: 400 }}>
          <ResponsiveContainer>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${((percent as number) * 100).toFixed(0)}%`}
                outerRadius={150}
                fill="#8884d8"
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#0D1117', border: '1px solid #30363D', borderRadius: '0.5rem' }}/>
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  );
}
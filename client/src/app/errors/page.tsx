// client/src/app/errors/page.tsx
'use client';
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import * as api from '../../services/api';
import { ApiError } from '../../types';
import { ErrorOutline } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { CustomTooltip } from '../../components/ui/CustomTooltip';

const COLORS = ['#D97706', '#DC2626']; // Yellow for Network, Red for Provider

export default function ErrorsPage() {
  const [errors, setErrors] = useState<ApiError[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      setErrors(await api.getErrors());
    } catch (error) { console.error("Failed to fetch errors:", error); }
    finally { setIsLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const errorTypeData = useMemo(() => {
    const counts = errors.reduce((acc, error) => {
      acc[error.type] = (acc[error.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [errors]);

  return (
    <motion.div 
      className="p-8"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <h1 className="text-3xl font-bold text-white mb-6 flex items-center"><ErrorOutline className="mr-3 text-red-500"/> Error Log</h1>
      
      {errorTypeData.length > 0 && (
        <div className="bg-[#161B22] p-6 rounded-lg border border-gray-700 mb-8">
          <h2 className="text-xl font-semibold text-white mb-4">Error Distribution by Type</h2>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={errorTypeData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                  {errorTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="bg-[#161B22] p-6 rounded-lg border border-gray-700">
        <div className="h-[60vh] overflow-y-auto space-y-3 pr-2">
          {isLoading && <p className="text-gray-400">Loading errors...</p>}
          {!isLoading && errors.length === 0 && <p className="text-gray-500">No errors recorded yet.</p>}
          {errors.map((error, index) => (
            <motion.div 
              key={index} 
              className="bg-[#0D1117] p-4 rounded-md border border-gray-800 text-sm font-mono transition-all hover:border-red-500/50"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
            >
              <div className="flex justify-between items-center mb-2 flex-wrap">
                <span className="font-bold text-red-400">{error.provider}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${error.type === 'NETWORK' ? 'bg-yellow-800 text-yellow-300' : 'bg-red-800 text-red-300'}`}>
                  {error.type} ERROR
                </span>
                <span className="text-xs text-gray-500">{new Date(error.timestamp).toLocaleString()}</span>
              </div>
              <p className="text-gray-400 text-xs">{error.method}</p>
              <p className="text-gray-300 mt-1 break-all">{error.error}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
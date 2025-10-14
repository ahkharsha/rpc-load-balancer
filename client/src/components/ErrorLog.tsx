import React from 'react';
import { ApiError } from '../types';
import { ErrorOutline } from '@mui/icons-material';

interface ErrorLogProps {
  errors: ApiError[];
}

export const ErrorLog: React.FC<ErrorLogProps> = ({ errors }) => {
  return (
    <div className="bg-[#161B22] p-6 rounded-lg border border-gray-700">
      <h2 className="text-xl font-semibold text-white mb-4 flex items-center"><ErrorOutline className="mr-2 text-red-500" /> Recent Errors</h2>
      <div className="h-96 overflow-y-auto space-y-3 pr-2">
        {errors.length === 0 && <p className="text-gray-500">No errors recorded yet.</p>}
        {errors.map((error, index) => (
          <div key={index} className="bg-[#0D1117] p-3 rounded-md border border-gray-700 text-sm">
            <div className="flex justify-between items-center mb-1">
              <span className="font-bold text-red-400 font-mono">{error.provider}</span>
              <span className="text-xs text-gray-500">{new Date(error.timestamp).toLocaleTimeString()}</span>
            </div>
            <p className="text-gray-400 font-mono text-xs">{error.method}</p>
            <p className="text-gray-300 mt-1">{error.error}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
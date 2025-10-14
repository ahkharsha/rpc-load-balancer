// client/src/components/ui/CustomTooltip.tsx
import React from 'react';

// Define a flexible type for the props that Recharts passes to a custom tooltip
interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number | string;
    color: string;
  }>;
  label?: string | number;
}

export const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#0D1117] p-3 rounded-lg border border-gray-700 shadow-xl text-sm">
        {label && <p className="font-mono text-cyan-400 mb-2">{`${label}`}</p>}
        {payload.map((pld, index) => (
          <div key={index} style={{ color: pld.color || '#fff' }}>
            {`${pld.name} : ${pld.value}`}
          </div>
        ))}
      </div>
    );
  }
  return null;
};
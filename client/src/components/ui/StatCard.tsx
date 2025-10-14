// client/src/components/ui/StatCard.tsx
import React, { ReactElement } from 'react';
import { motion } from 'framer-motion';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactElement;
}

export const StatCard: React.FC<StatCardProps> = ({ title, value, icon }) => {
  return (
    <motion.div 
      className="bg-[#161B22] p-5 rounded-lg border border-gray-700 flex items-center space-x-4"
      whileHover={{ scale: 1.03 }}
      transition={{ type: "spring", stiffness: 300 }}
    >
      <div className="flex-shrink-0 w-12 h-12 flex items-center justify-center rounded-full bg-gray-800 text-cyan-400">
  {/* Only clone if icon is a valid React element to satisfy types */}
  {icon && React.isValidElement(icon) ? React.cloneElement(icon, { className: "w-7 h-7" } as any) : null}
      </div>
      <div>
        <p className="text-sm text-gray-400">{title}</p>
        <p className="text-2xl font-bold text-white">{value}</p>
      </div>
    </motion.div>
  );
};
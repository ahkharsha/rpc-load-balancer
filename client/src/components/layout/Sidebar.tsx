// client/src/components/layout/Sidebar.tsx
'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AllInclusive, Dashboard, Dns, ErrorOutline, BarChart, Storage, MonitorHeart, Settings } from '@mui/icons-material';

const navItems = [
  { name: 'Dashboard', href: '/', icon: <Dashboard /> },
  { name: 'Providers', href: '/providers', icon: <Dns /> },
  { name: 'Error Log', href: '/errors', icon: <ErrorOutline /> },
  { name: 'Cache Stats', href: '/cache', icon: <Storage /> },
  { name: 'Request Stats', href: '/stats', icon: <BarChart /> },
  { name: 'System Health', href: '/health', icon: <MonitorHeart /> },
];

export const Sidebar = () => {
  const pathname = usePathname();

  return (
    <div className="w-64 h-screen bg-[#161B22] border-r border-gray-800 fixed top-0 left-0 flex flex-col">
      <div className="flex items-center justify-center p-6 border-b border-gray-800">
        <AllInclusive className="text-cyan-400 text-4xl mr-2" />
        <h1 className="text-xl font-bold text-white">LB Dashboard</h1>
      </div>
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.name} href={item.href}
              className={`flex items-center px-4 py-3 rounded-lg transition-colors duration-200 ${
                isActive
                  ? 'bg-cyan-600 text-white font-semibold shadow-lg'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              }`}
            >
              <span className="mr-3">{item.icon}</span>
              {item.name}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-gray-800">
        <Link href="/settings"
          className={`flex items-center px-4 py-3 rounded-lg transition-colors duration-200 ${
            pathname === '/settings'
              ? 'bg-gray-700 text-white'
              : 'text-gray-400 hover:bg-gray-800 hover:text-white'
          }`}
        >
          <Settings className="mr-3"/>
          Settings
        </Link>
      </div>
    </div>
  );
};
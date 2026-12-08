'use client';
import React, { useState, useEffect } from 'react';
import { AllInclusive, Dashboard, Dns, ErrorOutline, BarChart, Storage, Settings, Science } from '@mui/icons-material';
import toast from 'react-hot-toast';

// Replaced next/link and next/navigation with standard React and web APIs

const navItems = [
  { name: 'Dashboard', href: '/', icon: <Dashboard /> },
  { name: 'Providers', href: '/providers', icon: <Dns /> },
  { name: 'Error Log', href: '/errors', icon: <ErrorOutline /> },
  { name: 'Cache Stats', href: '/cache', icon: <Storage /> },
  { name: 'Request Stats', href: '/stats', icon: <BarChart /> },
  { name: 'Settings', href: '/settings', icon: <Settings /> },
];

export const Sidebar = () => {
  // Use window.location.pathname to get the current path
  const [pathname, setPathname] = useState('');
  useEffect(() => {
    // Set the path on component mount
    setPathname(window.location.pathname);
  }, []);

  const [isSimulating, setIsSimulating] = useState(false);

  const runSimulation = async () => {
    setIsSimulating(true);
    toast.loading('Starting simulation... Sending 150 requests.', { id: 'sim-toast' });

    // Use the configured API URL or local backend for the simulation
    const API_ENDPOINT = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001').replace(/\/+$/, '');

    const rpcPayloads = [
      { method: 'eth_blockNumber', params: [], id: 1 },
      { method: 'eth_gasPrice', params: [], id: 2 },
      { method: 'eth_getBlockByNumber', params: ['0x5BAD55', true], id: 3 }, // Cacheable
      { method: 'eth_getTransactionByHash', params: ['0x2c5e241c5955734241516e87a2a7a9a169b82a201c74b5c770c6a583232049e0'], id: 4 }, // Cacheable
      { method: 'eth_getBlockByNumber', params: ['latest', false], id: 5 },
    ];
    
    // Add an invalid payload to guarantee some errors will be generated
    const invalidPayload = { method: 'eth_thisMethodIsInvalidAndWillFail', params: ['error'], id: 99 };

    const requests = [];
    // Send 150 concurrent requests to simulate a load spike
    for (let i = 0; i < 150; i++) {
        // Make every 4th request an invalid one to generate a ~25% error rate
        const payload = i % 4 === 0 
            ? invalidPayload 
            : rpcPayloads[Math.floor(Math.random() * rpcPayloads.length)];

        const requestPromise = fetch(API_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ jsonrpc: '2.0', ...payload }),
        }).catch(err => console.error("Simulation request failed:", err));
        requests.push(requestPromise);
    }

    // Wait for all requests to settle (either succeed or fail)
    await Promise.allSettled(requests);

    toast.success('Simulation complete! Dashboard will update.', { id: 'sim-toast' });
    setIsSimulating(false);
  };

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
            // Use standard <a> tag instead of Next.js Link
            <a key={item.name} href={item.href}
              className={`flex items-center px-4 py-3 rounded-lg transition-colors duration-200 ${
                isActive
                  ? 'bg-cyan-600 text-white font-semibold shadow-lg'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              }`}
            >
              <span className="mr-3">{item.icon}</span>
              {item.name}
            </a>
          );
        })}
        
        {/* New Simulation Button - Moved and highlighted */}
        <div className="pt-4 mt-2 border-t border-gray-700/50">
            <button
              onClick={runSimulation}
              disabled={isSimulating}
              className={`w-full flex items-center justify-center px-4 py-3 rounded-lg transition-all duration-200 font-semibold text-white
                ${isSimulating
                  ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                  // New, more vibrant highlight style with a subtle pulse animation on hover
                  : 'bg-gradient-to-r from-purple-600 to-pink-600 shadow-lg shadow-pink-500/20 hover:shadow-xl hover:shadow-pink-500/30 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-pink-500'
                }
              `}
            >
              <Science className="mr-2" />
              {isSimulating ? 'Simulating...' : 'Simulate Load'}
            </button>
        </div>
      </nav>
    </div>
  );
};


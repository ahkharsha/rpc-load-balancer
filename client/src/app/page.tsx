// client/src/app/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { getProviders } from '../services/api';
import { Provider } from '../types';

export default function DashboardPage() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      // Don't set loading to true on interval refresh, only on initial load
      if (isLoading) {
        const providerData = await getProviders();
        setProviders(providerData);
        setIsLoading(false);
      } else {
        const providerData = await getProviders();
        setProviders(providerData);
      }
    };

    // Fetch data immediately on component mount
    fetchData();

    // Then, set up an interval to fetch data every 5 seconds
    const intervalId = setInterval(fetchData, 5000);

    // Clean up the interval when the component unmounts
    return () => clearInterval(intervalId);
  }, [isLoading]); // Rerun effect if isLoading changes

  return (
    <main className="flex min-h-screen flex-col items-center p-12 bg-gray-900 text-white">
      <header className="mb-10 text-center">
        <h1 className="text-4xl font-bold">Operator Dashboard</h1>
        <p className="text-gray-400">
          Real-time Monitoring for Ethereum RPC Load Balancer
        </p>
      </header>

      <div className="w-full max-w-4xl bg-gray-800 rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-semibold mb-4">Provider Status</h2>
        {isLoading ? (
          <p>Loading provider data...</p>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-600">
                <th className="p-3">Provider</th>
                <th className="p-3">Status</th>
                <th className="p-3">Weight</th>
                <th className="p-3">Circuit State</th>
              </tr>
            </thead>
            <tbody>
              {providers.map((provider) => (
                <tr key={provider.id} className="border-b border-gray-700">
                  <td className="p-3 font-mono">{provider.id}</td>
                  <td className="p-3">
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        provider.status === 'healthy'
                          ? 'bg-green-500 text-green-900'
                          : 'bg-red-500 text-red-900'
                      }`}
                    >
                      {provider.status}
                    </span>
                  </td>
                  <td className="p-3">{provider.weight}</td>
                  <td className="p-3 font-mono">{provider.circuitState}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <footer className="mt-12 text-center text-gray-500">
        <p>Built by A Harsha Kumar (22BCE1728), VIT Chennai</p>
      </footer>
    </main>
  );
}
// client/src/components/ProviderList.tsx
import React from 'react';
import { Provider } from '../types';
import { PowerSettingsNew, CheckCircle, Warning, Dns } from '@mui/icons-material';
import { toggleProvider } from '../services/api';

interface ProviderListProps {
  providers: Provider[];
  onUpdate: () => void; // Callback to refresh data after an action
}

const StatusIcon = ({ status }: { status: string }) => {
  if (status === 'healthy') {
    return <CheckCircle className="text-green-500" titleAccess="Healthy" />;
  }
  return <Warning className="text-yellow-500" titleAccess="Unhealthy" />;
};

export const ProviderList: React.FC<ProviderListProps> = ({ providers, onUpdate }) => {

  const handleToggle = async (provider: Provider) => {
    try {
      const isCurrentlyEnabled = provider.circuitState === 'CLOSED' || provider.circuitState === 'HALF_OPEN';
      await toggleProvider(provider.id, !isCurrentlyEnabled);
      onUpdate(); // Trigger a data refresh in the parent component
    } catch (error) {
      console.error(`Failed to toggle provider ${provider.id}:`, error);
      // Here you could add a user-facing error notification
    }
  };

  return (
    <div className="bg-[#161B22] p-6 rounded-lg border border-gray-700">
      <h2 className="text-xl font-semibold text-white mb-4 flex items-center">
        <Dns className="mr-2 text-cyan-400" /> RPC Providers
      </h2>
      <div className="space-y-3">
        {providers.map((provider) => (
          <div key={provider.id} className="flex items-center justify-between p-3 bg-[#0D1117] rounded-md border border-gray-700 hover:border-cyan-400 transition-all duration-300">
            <div className="flex items-center">
              <StatusIcon status={provider.status} />
              <span className="ml-3 font-mono text-white">{provider.id}</span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-400">Weight: <span className="font-semibold text-white">{provider.weight}</span></span>
              <span className={`text-xs font-mono px-2 py-1 rounded-full ${
                provider.circuitState === 'CLOSED' ? 'bg-green-900 text-green-300' : 
                provider.circuitState === 'HALF_OPEN' ? 'bg-yellow-900 text-yellow-300' : 'bg-red-900 text-red-300'
              }`}>
                {provider.circuitState}
              </span>
              <button 
                onClick={() => handleToggle(provider)}
                className="text-gray-400 hover:text-white transition-colors"
                title={provider.circuitState === 'OPEN' ? 'Enable Provider' : 'Disable Provider'}
              >
                <PowerSettingsNew />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
'use client';
import React, { useEffect, useState, useCallback, ChangeEvent, FormEvent } from 'react';
import * as api from '../../services/api';
import { Provider, SystemConfig } from '../../types';
import { Dns, AddCircleOutline, PowerSettingsNew, CheckCircle, Warning, Delete, Edit, PieChart as PieChartIcon } from '@mui/icons-material';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { CustomTooltip } from '../../components/ui/CustomTooltip';

const COLORS = ['#00C4FF', '#007BFF', '#8A2BE2', '#39FF14', '#FF8042'];

export default function ProvidersPage() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [config, setConfig] = useState<SystemConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddModalOpen, setAddModalOpen] = useState(false);
  const [editingProvider, setEditingProvider] = useState<Provider | null>(null);

  const fetchData = useCallback(async (showLoading = false) => {
    if(showLoading) setIsLoading(true);
    try {
      const [providersData, configData] = await Promise.all([
        api.getProviders(),
        api.getSystemConfig(),
      ]);
      setProviders(providersData);
      setConfig(configData);
    } catch (error) { toast.error("Failed to fetch data"); }
    finally { setIsLoading(false); }
  }, []);

  useEffect(() => { fetchData(true); }, [fetchData]);

  const handleApiAction = async (action: () => Promise<any>, successMessage: string) => {
    await toast.promise(
      action(),
      {
        loading: 'Processing...',
        success: () => {
          fetchData();
          setEditingProvider(null);
          setAddModalOpen(false);
          return successMessage;
        },
        error: (err) => err.response?.data?.error || 'Action failed',
      }
    );
  };

  const weightChartData = providers.map(p => ({ name: p.id, value: p.weight }));

  return (
    <motion.div 
      className="p-8"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-white flex items-center"><Dns className="mr-3 text-cyan-400"/> Provider Management</h1>
        <Button onClick={() => setAddModalOpen(true)} icon={<AddCircleOutline />}>Add Provider</Button>
      </div>

      {config?.routingStrategy === 'WEIGHTED' && providers.length > 0 && (
        <motion.div 
          className="bg-[#161B22] p-6 rounded-lg border border-gray-700 mb-8"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-xl font-semibold text-white mb-4 flex items-center">
            <PieChartIcon className="mr-2 text-cyan-400" /> Provider Weight Distribution
          </h2>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie 
                  data={weightChartData} 
                  dataKey="value" 
                  nameKey="name" 
                  cx="50%" 
                  cy="50%" 
                  outerRadius={100} 
                  label={({ name, percent }) => `${name} (${((percent as number) * 100).toFixed(0)}%)`}
                >
                  {weightChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      )}

      <div className="space-y-4">
        {isLoading ? <p>Loading providers...</p> : providers.map((p) => (
          <ProviderCard key={p.id} provider={p} config={config} onApiAction={handleApiAction} onEditWeight={() => setEditingProvider(p)} />
        ))}
      </div>

      <AddProviderModal isOpen={isAddModalOpen} onClose={() => setAddModalOpen(false)} onApiAction={handleApiAction} />
      
      {editingProvider && (
          <EditWeightModal 
            provider={editingProvider}
            isOpen={!!editingProvider} 
            onClose={() => setEditingProvider(null)} 
            onApiAction={handleApiAction} 
          />
      )}
    </motion.div>
  );
}

interface ProviderCardProps {
  provider: Provider;
  config: SystemConfig | null;
  onApiAction: (action: () => Promise<any>, msg: string) => void;
  onEditWeight: () => void;
}

const ProviderCard: React.FC<ProviderCardProps> = ({ provider, config, onApiAction, onEditWeight }) => {
  const handleToggle = () => {
    const isEnabled = provider.circuitState !== 'OPEN';
    onApiAction(() => api.toggleProvider(provider.id, !isEnabled), `Provider ${isEnabled ? 'disabled' : 'enabled'}`);
  };

  const handleRemove = () => {
    if (window.confirm(`Are you sure you want to remove provider "${provider.id}"?`)) {
      onApiAction(() => api.removeProvider(provider.id), 'Provider removed');
    }
  };

  const success = provider.stats?.successCount || 0;
  const failure = provider.stats?.failureCount || 0;
  const total = success + failure;
  const successRate = total > 0 ? ((success / total) * 100).toFixed(1) : 'N/A';
  const isEnabled = provider.circuitState !== 'OPEN';

  return (
    <motion.div 
      layout
      className="bg-[#161B22] p-4 rounded-lg border border-gray-700 transition-all duration-300"
      animate={{ borderColor: isEnabled ? (provider.status === 'healthy' ? '#28A745' : '#D97706') : '#DC3545' }}
    >
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-3">
          {provider.status === 'healthy' ? <CheckCircle className="text-green-500" /> : <Warning className="text-yellow-500" />}
          <span className="font-mono text-white text-lg">{provider.id}</span>
          <span className={`text-xs font-mono px-2 py-1 rounded-full ${
            provider.circuitState === 'CLOSED' ? 'bg-green-900 text-green-300' :
            provider.circuitState === 'HALF_OPEN' ? 'bg-yellow-900 text-yellow-300' : 'bg-red-900 text-red-300'
          }`}>
            {provider.circuitState}
          </span>
        </div>
        <div className="flex items-center space-x-2">
          <button onClick={handleRemove} title="Remove"><Delete className="text-gray-400 hover:text-red-500 transition-colors"/></button>
          <Button 
            onClick={handleToggle} 
            className={`w-28 ${isEnabled ? 'bg-red-600 hover:bg-red-500' : 'bg-green-600 hover:bg-green-500'}`}
            icon={<PowerSettingsNew />}
          >
            {isEnabled ? 'Disable' : 'Enable'}
          </Button>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-gray-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex space-x-4 text-sm">
          <span className="text-gray-400">Success: <span className="text-green-400 font-semibold">{success}</span></span>
          <span className="text-gray-400">Failure: <span className="text-red-400 font-semibold">{failure}</span></span>
          <span className="text-gray-400">Rate: <span className="text-white font-semibold">{successRate}%</span></span>
        </div>
        {config?.routingStrategy === 'WEIGHTED' && (
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-400">Weight:</span>
            <span className="text-white font-semibold w-8">{provider.weight}</span>
            <button onClick={onEditWeight} title="Edit Weight"><Edit className="w-4 h-4 text-gray-400 hover:text-cyan-400"/></button>
          </div>
        )}
      </div>
    </motion.div>
  );
};

interface AddProviderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApiAction: (action: () => Promise<any>, msg: string) => void;
}

const AddProviderModal: React.FC<AddProviderModalProps> = ({ isOpen, onClose, onApiAction }) => {
  const [id, setId] = useState('');
  const [url, setUrl] = useState('');
  const [weight, setWeight] = useState(10);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onApiAction(() => api.addProvider({ id, url, weight }), 'Provider added successfully');
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add New RPC Provider">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Provider ID" id="id" value={id} onChange={(e: ChangeEvent<HTMLInputElement>) => setId(e.target.value)} placeholder="e.g., quicknode" required />
        <Input label="RPC URL" id="url" value={url} onChange={(e: ChangeEvent<HTMLInputElement>) => setUrl(e.target.value)} placeholder="https://..." required />
        <Input label="Weight" id="weight" type="number" value={weight} onChange={(e: ChangeEvent<HTMLInputElement>) => setWeight(Number(e.target.value))} required />
        <div className="flex justify-end pt-2">
          <Button type="submit">Add Provider</Button>
        </div>
      </form>
    </Modal>
  );
};

interface EditWeightModalProps {
  provider: Provider;
  isOpen: boolean;
  onClose: () => void;
  onApiAction: (action: () => Promise<any>, msg: string) => void;
}

const EditWeightModal: React.FC<EditWeightModalProps> = ({ provider, isOpen, onClose, onApiAction }) => {
  const [weight, setWeight] = useState(provider.weight);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onApiAction(() => api.updateProviderWeight(provider.id, weight), `Weight for ${provider.id} updated`);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Update Weight for ${provider.id}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="New Weight" id="weight" type="number" value={weight} onChange={(e: ChangeEvent<HTMLInputElement>) => setWeight(Number(e.target.value))} required />
        <div className="flex justify-end pt-2">
          <Button type="submit">Update Weight</Button>
        </div>
      </form>
    </Modal>
  );
};
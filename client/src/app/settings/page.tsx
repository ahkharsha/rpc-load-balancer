// client/src/app/settings/page.tsx
'use client';
import React, { useEffect, useState, useCallback, ChangeEvent } from 'react';
import * as api from '../../services/api';
import { SystemConfig } from '../../types';
import { Settings, SyncAlt, Shield, Timer, Assessment, OndemandVideo, Restore } from '@mui/icons-material';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';

export default function SettingsPage() {
  const [config, setConfig] = useState<SystemConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [modal, setModal] = useState<'threshold' | 'interval' | 'recovery' | null>(null);
  const [numValue, setNumValue] = useState(0);

  const fetchData = useCallback(async () => {
    try {
      setConfig(await api.getSystemConfig());
    } catch (error) { toast.error("Failed to fetch config"); }
    finally { setIsLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleApiAction = async (action: () => Promise<any>, successMessage: string) => {
    const promise = action();
    toast.promise(promise, {
      loading: 'Updating...',
      success: (data) => {
        setConfig(data);
        setModal(null);
        return successMessage;
      },
      error: (err) => err.response?.data?.error || 'Update failed',
    });
  };

  const openModal = (type: 'threshold' | 'interval' | 'recovery') => {
    if (!config) return;
    if (type === 'threshold') setNumValue(config.circuitBreaker.failureThreshold);
    if (type === 'interval') setNumValue(config.healthCheckInterval);
    if (type === 'recovery') setNumValue(config.circuitBreaker.recoveryTimeout);
    setModal(type);
  };

  const handleModalSubmit = () => {
    if (modal === 'threshold') {
      handleApiAction(() => api.updateCircuitBreakerThreshold(numValue), 'Threshold updated');
    } else if (modal === 'interval') {
      handleApiAction(() => api.setHealthCheckInterval(numValue), 'Interval updated');
    } else if (modal === 'recovery') {
      handleApiAction(() => api.updateCircuitBreakerRecoveryTimeout(numValue), 'Recovery Timeout updated');
    }
  };

  if (isLoading || !config) return <div className="p-8">Loading Settings...</div>;
  
  const prometheusUrl = process.env.NEXT_PUBLIC_PROMETHEUS_URL || 'http://localhost:9090';
  const grafanaUrl = process.env.NEXT_PUBLIC_GRAFANA_URL || 'http://localhost:4000';


  return (
    <motion.div 
      className="p-8"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <h1 className="text-3xl font-bold text-white mb-6 flex items-center"><Settings className="mr-3 text-cyan-400"/> System Settings</h1>

      <div className="bg-[#161B22] p-6 rounded-lg border border-gray-700 max-w-2xl space-y-6">
        {/* Routing Strategy */}
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <SyncAlt className="mr-3 text-gray-500"/>
            <div>
              <h3 className="text-white font-semibold">Routing Strategy</h3>
              <p className="text-sm text-gray-400">Select how requests are distributed to providers.</p>
            </div>
          </div>
          <div className="flex rounded-md bg-[#0D1117] border border-gray-600 p-1">
            <button onClick={() => handleApiAction(() => api.updateRoutingStrategy('ROUND_ROBIN'), 'Strategy set to Round Robin')} className={`px-4 py-2 text-sm rounded ${config.routingStrategy === 'ROUND_ROBIN' ? 'bg-cyan-600 text-white font-semibold' : 'text-gray-400 hover:bg-gray-700'}`}>Round Robin</button>
            <button onClick={() => handleApiAction(() => api.updateRoutingStrategy('WEIGHTED'), 'Strategy set to Weighted')} className={`px-4 py-2 text-sm rounded ${config.routingStrategy === 'WEIGHTED' ? 'bg-cyan-600 text-white font-semibold' : 'text-gray-400 hover:bg-gray-700'}`}>Weighted</button>
          </div>
        </div>

        {/* Circuit Breaker */}
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Shield className="mr-3 text-gray-500"/>
            <div>
              <h3 className="text-white font-semibold">Failure Threshold</h3>
              <p className="text-sm text-gray-400">Failures before tripping the circuit.</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <span className="text-lg font-mono text-white">{config.circuitBreaker.failureThreshold}</span>
            <Button onClick={() => openModal('threshold')} variant="secondary">Change</Button>
          </div>
        </div>

        {/* Recovery Timeout */}
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Restore className="mr-3 text-gray-500"/>
            <div>
              <h3 className="text-white font-semibold">Recovery Timeout</h3>
              <p className="text-sm text-gray-400">Time before a tripped provider is retried (in ms).</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <span className="text-lg font-mono text-white">{config.circuitBreaker.recoveryTimeout} ms</span>
            <Button onClick={() => openModal('recovery')} variant="secondary">Change</Button>
          </div>
        </div>
        
        {/* Health Check Interval */}
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Timer className="mr-3 text-gray-500"/>
            <div>
              <h3 className="text-white font-semibold">Health Check Interval</h3>
              <p className="text-sm text-gray-400">How often to ping providers (in milliseconds).</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <span className="text-lg font-mono text-white">{config.healthCheckInterval} ms</span>
            <Button onClick={() => openModal('interval')} variant="secondary">Change</Button>
          </div>
        </div>

        {/* Grafana & Prometheus Links */}
        <div className="pt-6 border-t border-gray-800 flex space-x-4">
            <a href={prometheusUrl} target="_blank" rel="noopener noreferrer" className="flex-1 text-center px-4 py-2 border border-gray-700 rounded-md text-gray-300 bg-[#0D1117] hover:border-orange-500 transition-colors flex items-center justify-center space-x-2">
                <Assessment /> <span>View Prometheus</span>
            </a>
            <a href={grafanaUrl} target="_blank" rel="noopener noreferrer" className="flex-1 text-center px-4 py-2 border border-gray-700 rounded-md text-gray-300 bg-[#0D1117] hover:border-yellow-500 transition-colors flex items-center justify-center space-x-2">
                <OndemandVideo /> <span>Open Grafana</span>
            </a>
        </div>
      </div>

      <Modal 
        isOpen={!!modal} 
        onClose={() => setModal(null)} 
        title={
          modal === 'threshold' ? 'Set Failure Threshold' :
          modal === 'recovery' ? 'Set Recovery Timeout' :
          'Set Health Check Interval'
        }
      >
        <div className="space-y-4">
          <Input 
            label={
              modal === 'threshold' ? 'Failures' : 'Milliseconds'
            }
            id="numValue" 
            type="number" 
            value={numValue} 
            onChange={(e: ChangeEvent<HTMLInputElement>) => setNumValue(Number(e.target.value))} 
            required 
          />
          <div className="flex justify-end">
            <Button onClick={handleModalSubmit}>Set Value</Button>
          </div>
        </div>
      </Modal>
    </motion.div>
  );
}
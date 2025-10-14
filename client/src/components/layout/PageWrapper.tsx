'use client';

import React, { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { WarningAmber } from '@mui/icons-material';
import { Modal } from '../ui/Modal';
import { motion } from 'framer-motion';

export const PageWrapper = ({ children }: { children: React.ReactNode }) => {
  const [isAlertModalOpen, setAlertModalOpen] = useState(false);

  return (
    <>
      <Toaster 
        position="bottom-center"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#161B22',
            color: '#E6EDF3',
            border: '1px solid #30363D',
            padding: '16px',
            fontSize: '16px',
            minWidth: '300px',
            boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
          },
          success: {
            iconTheme: { primary: '#28A745', secondary: '#161B22' },
          },
          error: {
            iconTheme: { primary: '#DC3545', secondary: '#161B22' },
          },
        }}
      />
      
      {children}

      <motion.button
        onClick={() => setAlertModalOpen(true)}
        className="fixed bottom-6 right-6 z-40 w-16 h-16 bg-yellow-500 text-white rounded-full flex items-center justify-center shadow-2xl shadow-yellow-500/30"
        title="View Alerting Conditions"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        animate={{
          scale: [1, 1.05, 1],
          transition: { duration: 1.5, repeat: Infinity }
        }}
      >
        <WarningAmber fontSize="large" />
      </motion.button>

      <Modal
        isOpen={isAlertModalOpen}
        onClose={() => setAlertModalOpen(false)}
        title="System Alerting Conditions"
      >
        <div className="space-y-4 text-gray-300">
          <p className="text-sm text-gray-400">
            The system logs alerts based on the following conditions. Complex, time-based alerts should be configured in a dedicated monitoring tool like Grafana.
          </p>
          
          <div>
            <h4 className="font-bold text-red-500">🔴 Critical Alerts (Logged as FATAL)</h4>
            <ul className="list-disc list-inside mt-1 space-y-1">
              <li><span className="font-semibold">All Providers Unhealthy:</span> Triggers when the system has no healthy providers available to route requests.</li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-yellow-500">🟡 Warning Alerts (Logged as WARN)</h4>
            <ul className="list-disc list-inside mt-1 space-y-1">
              <li><span className="font-semibold">Only 1 Provider Remaining:</span> Triggers when the pool of healthy providers drops to one, risking a single point of failure.</li>
              <li><span className="font-semibold">Cache Hit Rate Drops:</span> Triggers if the cache hit rate falls below the configured threshold (e.g., 20%).</li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-cyan-400">🔵 Recommended Grafana/Prometheus Alerts</h4>
            <ul className="list-disc list-inside mt-1 space-y-1">
              <li><span className="font-semibold">Provider Latency Spike:</span> Alert when a provider's response time is significantly higher than its moving average.</li>
              <li><span className="font-semibold">High Error Rate:</span> Alert if the percentage of failed requests exceeds a threshold (e.g., 5%) over a 5-minute window.</li>
              <li><span className="font-semibold">Provider Consistently Slower:</span> Alert if one provider's average latency is consistently higher than the others over a long period.</li>
            </ul>
          </div>
        </div>
      </Modal>
    </>
  );
};
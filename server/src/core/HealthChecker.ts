// server/src/core/HealthChecker.ts
import axios from 'axios';
import { providerManager } from '../services/ProviderManager';
import { systemState } from './SystemState'; // Import systemState
import { metricsService } from '../services/MetricsService';
import logger from '../utils/logger';

class HealthChecker {
  private timer: NodeJS.Timeout | null = null;

  constructor() {
    logger.info('❤️ HealthChecker initialized');
    this.start();
  }

  public start() {
    // Clear existing timer if it exists
    if (this.timer) {
      clearInterval(this.timer);
    }
    // Immediately run the check once
    this.checkAllProviders();
    // Start a new interval with the dynamic interval from systemState
    this.timer = setInterval(() => {
      this.checkAllProviders();
    }, systemState.getConfig().healthCheckInterval);
  }

  public restart() {
    logger.info('Restarting HealthChecker with new interval...');
    this.start();
  }

  private async checkAllProviders() {
    const providers = await providerManager.getProviders();
    metricsService.activeProviders.set(providers.length); // Update active providers gauge

    providers.forEach(provider => {
      this.pingProvider(provider.id, provider.url);
    });
  }

  private async pingProvider(id: string, url: string) {
    try {
      await axios.post(
        url,
        { jsonrpc: '2.0', method: 'eth_blockNumber', params: [], id: 1 },
        { timeout: 5000 }
      );
      providerManager.updateProviderStatus(id, 'healthy');
      metricsService.providerHealthStatus.set({ provider: id }, 1);
    } catch (error) {
      logger.warn({ provider: id }, `Provider ${id} is unhealthy.`);
      providerManager.updateProviderStatus(id, 'unhealthy');
      metricsService.providerHealthStatus.set({ provider: id }, 0);
    }
  }
}

// Export a single instance
export const healthChecker = new HealthChecker();
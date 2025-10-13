// server/src/core/HealthChecker.ts
import axios from 'axios';
import { providerManager } from '../services/ProviderManager';
import { config } from '../config';
import { metricsService } from '../services/MetricsService'; // 👈 Import metrics
import logger from '../utils/logger';

class HealthChecker {
  constructor() {
    logger.info('❤️ HealthChecker initialized');
    // Run the first check immediately on startup
    this.checkAllProviders();
    this.start();
  }

  private start() {
    setInterval(() => {
      this.checkAllProviders();
    }, config.healthCheck.interval);
  }

  private async checkAllProviders() {
    const providers = providerManager.getProviders();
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
      metricsService.providerHealthStatus.set({ provider: id }, 1); // 👈 Set gauge to 1 (healthy)
    } catch (error) {
      logger.warn({ provider: id }, `Provider ${id} is unhealthy.`);
      providerManager.updateProviderStatus(id, 'unhealthy');
      metricsService.providerHealthStatus.set({ provider: id }, 0); // 👈 Set gauge to 0 (unhealthy)
    }
  }
}

export const healthChecker = new HealthChecker();
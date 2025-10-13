// server/src/core/HealthChecker.ts
import axios from 'axios';
import { providerManager } from '../services/ProviderManager';
import { config } from '../config';

class HealthChecker {
  constructor() {
    console.log('❤️ HealthChecker initialized');
    this.start();
  }

  // Periodically run health checks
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

  // Ping a single provider with a simple RPC call
  private async pingProvider(id: string, url: string) {
    try {
      await axios.post(
        url,
        { jsonrpc: '2.0', method: 'eth_blockNumber', params: [], id: 1 },
        { timeout: 5000 } // 5 second timeout
      );
      // If the request succeeds, mark as healthy
      providerManager.updateProviderStatus(id, 'healthy');
    } catch (error) {
      // If it fails, mark as unhealthy
      console.warn(`Provider ${id} is unhealthy.`);
      providerManager.updateProviderStatus(id, 'unhealthy');
    }
  }
}

// Export a single instance
export const healthChecker = new HealthChecker();
// server/src/core/RoutingService.ts
import { config } from '../config';
import { providerManager } from '../services/ProviderManager';
import { Provider } from '../types';

class RoutingService {
  private roundRobinIndex = 0;

  public getNextProvider(): Provider | null {
    const healthyProviders = providerManager.getHealthyProviders();

    if (healthyProviders.length === 0) {
      console.error('🚨 No healthy providers available for routing!');
      return null;
    }

    if (config.routingStrategy === 'WEIGHTED') {
      return this.getWeightedProvider(healthyProviders);
    }

    // Default to Round Robin
    return this.getRoundRobinProvider(healthyProviders);
  }

  private getRoundRobinProvider(providers: Provider[]): Provider {
    const provider = providers[this.roundRobinIndex % providers.length];
    this.roundRobinIndex++;
    return provider;
  }

  private getWeightedProvider(providers: Provider[]): Provider {
    const totalWeight = providers.reduce((sum, p) => sum + p.weight, 0);
    let random = Math.random() * totalWeight;

    for (const provider of providers) {
      random -= provider.weight;
      if (random <= 0) {
        return provider;
      }
    }

    // Fallback to the last provider in case of rounding errors
    return providers[providers.length - 1];
  }
}

export const routingService = new RoutingService();
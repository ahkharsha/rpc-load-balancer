// server/src/core/RoutingService.ts
import { systemState } from './SystemState';
import { providerManager } from '../services/ProviderManager';
import { Provider } from '../types';
import { metricsService } from '../services/MetricsService';
import logger from '../utils/logger';

class RoutingService {
  private roundRobinIndex = 0;
  private lastProviderId: string | null = null;

  public getNextProvider(isRetry: boolean = false): Provider | null {
    let healthyProviders = providerManager.getHealthyProviders();

    if (healthyProviders.length === 0) {
      logger.error('🚨 No healthy providers available for routing!');
      return null;
    }

    if (isRetry && this.lastProviderId && healthyProviders.length > 1) {
      healthyProviders = healthyProviders.filter(p => p.id !== this.lastProviderId);
    }

    const strategy = systemState.getConfig().routingStrategy;
    let provider: Provider;

    if (strategy === 'WEIGHTED') {
      metricsService.routingStrategyDistribution.labels('weighted').inc();
      provider = this.getWeightedProvider(healthyProviders);
    } else {
      metricsService.routingStrategyDistribution.labels('round_robin').inc();
      provider = this.getRoundRobinProvider(healthyProviders);
    }

    this.lastProviderId = provider.id;
    return provider;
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
    return providers[providers.length - 1];
  }
}

export const routingService = new RoutingService();
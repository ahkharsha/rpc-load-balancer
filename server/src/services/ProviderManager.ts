// server/src/services/ProviderManager.ts
import { config } from '../config';
import { Provider, ProviderStatus } from '../types';
import logger from '../utils/logger';
import { metricsService } from '../services/MetricsService';

const CircuitState = {
  CLOSED: 0,
  OPEN: 1,
  HALF_OPEN: 2,
};

class ProviderManager {
  private providers: Provider[];

  constructor() {
    this.providers = config.providers.map(p => ({
      ...p,
      status: 'unhealthy',
      circuitState: 'CLOSED',
      failureCount: 0,
    }));
    logger.info('✅ ProviderManager initialized');
  }

  // --- NEW: Add a provider ---
  public addProvider(providerConfig: { id: string; url: string; weight: number }): Provider {
    if (this.providers.some(p => p.id === providerConfig.id)) {
      throw new Error(`Provider with id '${providerConfig.id}' already exists.`);
    }
    const newProvider: Provider = {
      ...providerConfig,
      status: 'unhealthy', // Will be updated by the next health check
      circuitState: 'CLOSED',
      failureCount: 0,
    };
    this.providers.push(newProvider);
    logger.info({ provider: newProvider }, 'Added new provider');
    return newProvider;
  }

  // --- NEW: Update a provider's weight ---
  public updateProviderWeight(id: string, weight: number): Provider | undefined {
    const provider = this.providers.find(p => p.id === id);
    if (provider) {
      provider.weight = weight;
      logger.info({ provider: id, newWeight: weight }, 'Updated provider weight');
    }
    return provider;
  }

  // --- NEW: Manually enable or disable a provider ---
  public toggleProvider(id: string, enabled: boolean): Provider | undefined {
    const provider = this.providers.find(p => p.id === id);
    if (provider) {
      if (enabled) {
        this.resetCircuit(id); // The easiest way to re-enable is to reset its state
        logger.info({ provider: id }, 'Manually enabled provider');
      } else {
        this.tripCircuit(id); // The easiest way to disable is to trip its circuit
        logger.warn({ provider: id }, 'Manually disabled provider');
      }
    }
    return provider;
  }

  // --- Existing Methods ---
  getProviders(): Provider[] {
    return this.providers;
  }

  getHealthyProviders(): Provider[] {
    return this.providers.filter(
      p => p.circuitState === 'CLOSED' || p.circuitState === 'HALF_OPEN'
    );
  }

  updateProviderStatus(id: string, status: ProviderStatus) {
    const provider = this.providers.find(p => p.id === id);
    if (provider) {
      if (status === 'healthy' && provider.status === 'unhealthy') {
        this.resetCircuit(id);
      }
      provider.status = status;
    }
  }

  recordFailure(id: string) {
    const provider = this.providers.find(p => p.id === id);
    if (!provider || provider.circuitState === 'OPEN') return;
    if (provider.circuitState === 'HALF_OPEN') {
      logger.warn({ provider: id }, 'Test request failed. Re-tripping circuit.');
      this.tripCircuit(id);
      return;
    }
    provider.failureCount++;
    logger.warn({ provider: id, newCount: provider.failureCount }, `Failure recorded`);
    if (provider.failureCount >= config.circuitBreaker.failureThreshold) {
      this.tripCircuit(id);
    }
  }

  recordSuccess(id: string) {
    this.resetCircuit(id);
  }

  private resetCircuit(id: string) {
    const provider = this.providers.find(p => p.id === id);
    if (provider) {
      if (provider.circuitState !== 'CLOSED') {
        logger.info({ provider: id }, `Circuit for ${id} has been reset to CLOSED.`);
      }
      provider.circuitState = 'CLOSED';
      provider.failureCount = 0;
      metricsService.circuitBreakerState.set({ provider: id }, CircuitState.CLOSED);
    }
  }

  private tripCircuit(id: string) {
    const provider = this.providers.find(p => p.id === id);
    if (!provider) return;
    logger.error({ provider: id }, `Circuit for ${id} is now OPEN.`);
    provider.circuitState = 'OPEN';
    metricsService.circuitBreakerState.set({ provider: id }, CircuitState.OPEN);
    setTimeout(() => {
      this.halfOpenCircuit(id);
    }, config.circuitBreaker.recoveryTimeout);
  }

  private halfOpenCircuit(id: string) {
    const provider = this.providers.find(p => p.id === id);
    if (provider) {
      logger.info({ provider: id }, `Circuit for ${id} is now HALF_OPEN.`);
      provider.circuitState = 'HALF_OPEN';
      metricsService.circuitBreakerState.set({ provider: id }, CircuitState.HALF_OPEN);
    }
  }
}

export const providerManager = new ProviderManager();
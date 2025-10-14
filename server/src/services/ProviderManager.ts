// server/src/services/ProviderManager.ts
import { config } from '../config';
import { Provider, ProviderStats, ProviderStatus } from '../types';
import logger from '../utils/logger';
import { metricsService } from '../services/MetricsService';
import { systemState } from '../core/SystemState';

const CircuitState = { CLOSED: 0, OPEN: 1, HALF_OPEN: 2 };

class ProviderManager {
  private providers: Provider[];
  private stats: Map<string, ProviderStats> = new Map();

  constructor() {
    this.providers = config.providers.map(p => {
      this.stats.set(p.id, { successCount: 0, failureCount: 0 });
      return { ...p, status: 'unhealthy', circuitState: 'CLOSED', failureCount: 0, backoffFactor: 1 };
    });
    logger.info('✅ ProviderManager initialized');
  }

  // --- Provider Management ---
  public addProvider(providerConfig: { id: string; url: string; weight: number }): Provider {
    if (this.providers.some(p => p.id === providerConfig.id)) {
      throw new Error(`Provider with id '${providerConfig.id}' already exists.`);
    }
    const newProvider: Provider = {
      ...providerConfig,
      status: 'unhealthy', circuitState: 'CLOSED', failureCount: 0, backoffFactor: 1,
    };
    this.providers.push(newProvider);
    this.stats.set(newProvider.id, { successCount: 0, failureCount: 0 });
    logger.info({ provider: newProvider }, 'Added new provider');
    return newProvider;
  }

  public removeProvider(id: string): boolean {
    const index = this.providers.findIndex(p => p.id === id);
    if (index > -1) {
      this.providers.splice(index, 1);
      this.stats.delete(id);
      logger.info({ provider: id }, 'Removed provider');
      return true;
    }
    return false;
  }
  
  public updateProviderWeight(id: string, weight: number): Provider | undefined {
    const provider = this.providers.find(p => p.id === id);
    if (provider) {
      provider.weight = weight;
      logger.info({ provider: id, newWeight: weight }, 'Updated provider weight');
    }
    return provider;
  }

  public toggleProvider(id: string, enabled: boolean): Provider | undefined {
    const provider = this.providers.find(p => p.id === id);
    if (provider) {
      enabled ? this.resetCircuit(id) : this.tripCircuit(id, true);
      logger.info({ provider: id, enabled }, `Manually toggled provider`);
    }
    return provider;
  }

  // --- State & Stats ---
  getProviders(): (Provider & { stats: ProviderStats | undefined })[] {
    return this.providers.map(p => ({ ...p, stats: this.stats.get(p.id) }));
  }

  getHealthyProviders(): Provider[] {
    return this.providers.filter(p => p.circuitState === 'CLOSED' || p.circuitState === 'HALF_OPEN');
  }

  updateProviderStatus(id: string, status: ProviderStatus) {
    const provider = this.providers.find(p => p.id === id);
    if (provider) {
      if (status === 'healthy' && provider.status === 'unhealthy') this.resetCircuit(id);
      provider.status = status;
    }
  }

  // --- Failure & Success Recording ---
  recordFailure(id: string, errorType: 'NETWORK' | 'PROVIDER') {
    const provider = this.providers.find(p => p.id === id);
    if (!provider || provider.circuitState === 'OPEN') return;

    this.stats.get(id)!.failureCount++;
    metricsService.errorRateByType.labels(provider.id, errorType).inc();

    if (provider.circuitState === 'HALF_OPEN') {
      logger.warn({ provider: id }, 'Test request failed. Re-tripping circuit.');
      this.tripCircuit(id);
      return;
    }

    provider.failureCount++;
    logger.warn({ provider: id, newCount: provider.failureCount }, `Failure recorded`);
    if (provider.failureCount >= systemState.getConfig().circuitBreaker.failureThreshold) {
      this.tripCircuit(id);
    }
  }

  recordSuccess(id: string) {
    this.stats.get(id)!.successCount++;
    this.resetCircuit(id);
  }

  // --- Circuit Breaker Logic with Exponential Backoff ---
  private resetCircuit(id: string) {
    const provider = this.providers.find(p => p.id === id);
    if (provider) {
      if (provider.circuitState !== 'CLOSED') logger.info({ provider: id }, `Circuit for ${id} has been reset to CLOSED.`);
      provider.circuitState = 'CLOSED';
      provider.failureCount = 0;
      provider.backoffFactor = 1; // Reset backoff on success
      metricsService.circuitBreakerState.set({ provider: id }, CircuitState.CLOSED);
    }
  }

  private tripCircuit(id: string, manual = false) {
    const provider = this.providers.find(p => p.id === id);
    if (!provider) return;
    
    logger.error({ provider: id, manual }, `Circuit for ${id} is now OPEN.`);
    provider.circuitState = 'OPEN';
    metricsService.circuitBreakerState.set({ provider: id }, CircuitState.OPEN);

    const recoveryTimeout = systemState.getConfig().circuitBreaker.recoveryTimeout;
    const backoffTimeout = recoveryTimeout * provider.backoffFactor;

    setTimeout(() => {
      this.halfOpenCircuit(id);
    }, backoffTimeout);

    // Increase backoff for next failure, capped at 8x
    if (provider.backoffFactor < 8) provider.backoffFactor *= 2;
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
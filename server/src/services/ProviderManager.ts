// server/src/services/ProviderManager.ts
import { config } from '../config';
import { Provider, ProviderStatus } from '../types';

class ProviderManager {
  private providers: Provider[];

  constructor() {
    this.providers = config.providers.map(p => ({
      ...p,
      status: 'unhealthy',
      circuitState: 'CLOSED',
      failureCount: 0,
    }));
    console.log('✅ ProviderManager initialized');
  }

  getProviders(): Provider[] {
    return this.providers;
  }

  // 🔽 THIS IS THE KEY CHANGE 🔽
  // We now define a "healthy" provider for routing as one whose circuit is not OPEN.
  // This allows the router to send requests to a provider that the health check
  // might see as temporarily down, which is necessary for recording failures.
  getHealthyProviders(): Provider[] {
    return this.providers.filter(
      p => p.circuitState === 'CLOSED' || p.circuitState === 'HALF_OPEN'
    );
  }

  updateProviderStatus(id: string, status: ProviderStatus) {
    const provider = this.providers.find(p => p.id === id);
    if (provider) {
      // If a provider comes back online, we should reset its circuit
      if (status === 'healthy' && provider.status === 'unhealthy') {
        this.resetCircuit(id);
      }
      provider.status = status;
    }
  }

  // Called when a request to a provider fails
  recordFailure(id: string) {
    const provider = this.providers.find(p => p.id === id);
    if (!provider || provider.circuitState === 'OPEN') return;

    // If the provider was in HALF_OPEN, any failure should immediately re-trip the circuit.
    if (provider.circuitState === 'HALF_OPEN') {
      console.warn(`Test request to HALF_OPEN provider ${id} failed. Re-tripping circuit.`);
      this.tripCircuit(id);
      return;
    }

    provider.failureCount++;
    console.warn(`Failure recorded for ${id}. Count: ${provider.failureCount}`);

    // If failures exceed the threshold, trip the circuit!
    if (provider.failureCount >= config.circuitBreaker.failureThreshold) {
      this.tripCircuit(id);
    }
  }

  // Called when a request succeeds
  recordSuccess(id: string) {
    this.resetCircuit(id);
  }

  private resetCircuit(id: string) {
    const provider = this.providers.find(p => p.id === id);
    if (provider) {
      if (provider.circuitState !== 'CLOSED') {
        console.log(`✅ Circuit for ${id} has been reset to CLOSED.`);
      }
      provider.circuitState = 'CLOSED';
      provider.failureCount = 0;
    }
  }

  private tripCircuit(id: string) {
    const provider = this.providers.find(p => p.id === id);
    if (!provider) return;

    console.error(`🚨 Circuit for ${id} is now OPEN. No traffic will be sent.`);
    provider.circuitState = 'OPEN';

    setTimeout(() => {
      this.halfOpenCircuit(id);
    }, config.circuitBreaker.recoveryTimeout);
  }

  private halfOpenCircuit(id: string) {
    const provider = this.providers.find(p => p.id === id);
    if (provider) {
      console.log(`⏳ Circuit for ${id} is now HALF_OPEN. A test request will be allowed.`);
      provider.circuitState = 'HALF_OPEN';
    }
  }
}

export const providerManager = new ProviderManager();
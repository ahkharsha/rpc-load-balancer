// server/src/types/index.ts
export type ProviderStatus = 'healthy' | 'unhealthy';
export type CircuitState = 'OPEN' | 'CLOSED' | 'HALF_OPEN';

export interface ProviderStats {
  successCount: number;
  failureCount: number;
}

export interface Provider {
  id: string;
  url: string;
  weight: number;
  status: ProviderStatus;
  circuitState: CircuitState;
  failureCount: number;
  backoffFactor: number; // For exponential backoff
}
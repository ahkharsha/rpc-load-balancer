// server/src/types/index.ts
export type ProviderStatus = 'healthy' | 'unhealthy';
export type CircuitState = 'OPEN' | 'CLOSED' | 'HALF_OPEN';

export interface Provider {
  id: string;
  url: string;
  weight: number;
  status: ProviderStatus;
  circuitState: CircuitState;
  failureCount: number;
}
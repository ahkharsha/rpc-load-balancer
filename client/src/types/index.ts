// client/src/types/index.ts
export type RoutingStrategy = 'ROUND_ROBIN' | 'WEIGHTED';
export type CircuitState = 'OPEN' | 'CLOSED' | 'HALF_OPEN';
export type ProviderStatus = 'healthy' | 'unhealthy';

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
  stats: ProviderStats;
}

export interface SystemConfig {
  routingStrategy: RoutingStrategy;
  circuitBreaker: {
    failureThreshold: number;
    recoveryTimeout: number;
  };
  healthCheckInterval: number;
}

export interface ApiError {
  provider: string;
  method: string;
  error: string;
  type: 'NETWORK' | 'PROVIDER';
  timestamp: string;
}

// --- NEW ---
export interface CacheStats {
  hits: number;
  misses: number;
  hitRate: number;
}

export interface RequestStats {
  [method: string]: number;
}
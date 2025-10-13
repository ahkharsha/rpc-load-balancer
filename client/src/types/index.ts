// client/src/types/index.ts
export interface Provider {
  id: string;
  status: 'healthy' | 'unhealthy';
  weight: number;
  circuitState: 'OPEN' | 'CLOSED' | 'HALF_OPEN';
}
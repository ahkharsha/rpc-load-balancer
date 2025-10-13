// client/src/types/index.ts
export interface Provider {
  id: string;
  status: 'healthy' | 'unhealthy';
  weight: number;
  // The server uses circuitState, the frontend should match it
  circuitState: 'OPEN' | 'CLOSED' | 'HALF_OPEN';
}
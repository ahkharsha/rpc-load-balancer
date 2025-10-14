// server/src/core/SystemState.ts
import { config as staticConfig } from '../config';

export type RoutingStrategy = 'ROUND_ROBIN' | 'WEIGHTED';

export interface SystemConfig {
  routingStrategy: RoutingStrategy;
  circuitBreaker: {
    failureThreshold: number;
    recoveryTimeout: number;
  };
}

class SystemState {
  private config: SystemConfig;
  private errors: any[] = [];
  private readonly MAX_ERRORS = 50;

  constructor() {
    this.config = {
      // FIX: Assert the type to satisfy TypeScript
      routingStrategy: staticConfig.routingStrategy as RoutingStrategy,
      circuitBreaker: { ...staticConfig.circuitBreaker },
    };
  }

  public getConfig(): SystemConfig {
    return this.config;
  }

  public setRoutingStrategy(strategy: RoutingStrategy) {
    this.config.routingStrategy = strategy;
  }

  public setCircuitBreakerThreshold(threshold: number) {
    this.config.circuitBreaker.failureThreshold = threshold;
  }
  
  public addError(error: any) {
    this.errors.unshift(error);
    if (this.errors.length > this.MAX_ERRORS) {
      this.errors.pop();
    }
  }

  public getErrors(): any[] {
    return this.errors;
  }
}

export const systemState = new SystemState();
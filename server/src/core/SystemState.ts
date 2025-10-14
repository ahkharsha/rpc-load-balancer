// server/src/core/SystemState.ts
import { config as staticConfig } from '../config';

export type RoutingStrategy = 'ROUND_ROBIN' | 'WEIGHTED';

export interface SystemConfig {
  routingStrategy: RoutingStrategy;
  circuitBreaker: {
    failureThreshold: number;
    recoveryTimeout: number; // This property already exists
  };
  healthCheckInterval: number;
}

class SystemState {
  private config: SystemConfig;
  private errors: any[] = [];
  private readonly MAX_ERRORS = 50;

  constructor() {
    this.config = {
      routingStrategy: staticConfig.routingStrategy as RoutingStrategy,
      circuitBreaker: { ...staticConfig.circuitBreaker },
      healthCheckInterval: staticConfig.healthCheck.interval,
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

  // --- NEW METHOD ---
  public setCircuitBreakerRecoveryTimeout(timeout: number) {
    this.config.circuitBreaker.recoveryTimeout = timeout;
  }

  public setHealthCheckInterval(interval: number) {
    this.config.healthCheckInterval = interval;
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
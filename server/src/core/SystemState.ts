// server/src/core/SystemState.ts
import { config as staticConfig } from '../config';
import { cachingService } from '../services/CachingService'; // Import caching service for Redis instance

export type RoutingStrategy = 'ROUND_ROBIN' | 'WEIGHTED';

export interface SystemConfig {
  routingStrategy: RoutingStrategy;
  circuitBreaker: {
    failureThreshold: number;
    recoveryTimeout: number;
  };
  healthCheckInterval: number;
}

const REDIS_ERRORS_KEY = 'system:errors';
const MAX_ERRORS = 50;

class SystemState {
  private config: SystemConfig;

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

  public setCircuitBreakerRecoveryTimeout(timeout: number) {
    this.config.circuitBreaker.recoveryTimeout = timeout;
  }

  public setHealthCheckInterval(interval: number) {
    this.config.healthCheckInterval = interval;
  }

  public async addError(error: any) {
    // Add the new error to the start of the Redis list
    await cachingService.redis.lpush(REDIS_ERRORS_KEY, JSON.stringify(error));
    // Trim the list to keep only the most recent MAX_ERRORS
    await cachingService.redis.ltrim(REDIS_ERRORS_KEY, 0, MAX_ERRORS - 1);
  }

  public async getErrors(): Promise<any[]> {
    // Get all errors from the Redis list
    const errorStrings = await cachingService.redis.lrange(REDIS_ERRORS_KEY, 0, -1);
    // Parse the JSON strings back into objects
    return errorStrings.map(e => JSON.parse(e));
  }
}

export const systemState = new SystemState();
// server/src/services/MetricsService.ts
import client from 'prom-client';
import logger from '../utils/logger';

class MetricsService {
  public registry = new client.Registry();
  private collectDefaultMetrics = client.collectDefaultMetrics;

  public rpcRequestsTotal: client.Counter;
  public cacheHitsTotal: client.Counter;
  public cacheMissesTotal: client.Counter;
  public providerHealthStatus: client.Gauge;
  public circuitBreakerState: client.Gauge;
  public errorRateByType: client.Counter; // FIX: Add the new metric

  constructor() {
    this.collectDefaultMetrics({ register: this.registry });

    this.rpcRequestsTotal = new client.Counter({
      name: 'rpc_requests_total',
      help: 'Total number of RPC requests received',
      labelNames: ['method', 'provider', 'status'],
    });

    this.cacheHitsTotal = new client.Counter({
      name: 'rpc_cache_hits_total',
      help: 'Total number of cache hits',
    });

    this.cacheMissesTotal = new client.Counter({
      name: 'rpc_cache_misses_total',
      help: 'Total number of cache misses',
    });

    this.providerHealthStatus = new client.Gauge({
      name: 'provider_health_status',
      help: 'Health status of a provider (1 for healthy, 0 for unhealthy)',
      labelNames: ['provider'],
    });

    this.circuitBreakerState = new client.Gauge({
      name: 'provider_circuit_breaker_state',
      help: 'State of the circuit breaker for a provider (0=CLOSED, 1=OPEN, 2=HALF_OPEN)',
      labelNames: ['provider'],
    });

    // FIX: Define the new metric's properties
    this.errorRateByType = new client.Counter({
        name: 'rpc_error_rate_by_type',
        help: 'Number of errors by type (Network vs Provider)',
        labelNames: ['provider', 'type'],
    });

    this.registry.registerMetric(this.rpcRequestsTotal);
    this.registry.registerMetric(this.cacheHitsTotal);
    this.registry.registerMetric(this.cacheMissesTotal);
    this.registry.registerMetric(this.providerHealthStatus);
    this.registry.registerMetric(this.circuitBreakerState);
    this.registry.registerMetric(this.errorRateByType); // FIX: Register the new metric

    logger.info('📊 MetricsService initialized');
  }
}

export const metricsService = new MetricsService();
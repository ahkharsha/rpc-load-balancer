// server/src/services/MetricsService.ts
import client from 'prom-client';
import logger from '../utils/logger';

class MetricsService {
  public registry = new client.Registry();
  private collectDefaultMetrics = client.collectDefaultMetrics;

  public rpcRequestsTotal: client.Counter;
  public cacheHitsTotal: client.Counter;
  public cacheMissesTotal: client.Counter;
  public errorRateByType: client.Counter;
  public routingStrategyDistribution: client.Counter;

  public providerHealthStatus: client.Gauge;
  public circuitBreakerState: client.Gauge;
  public cacheHitRate: client.Gauge;
  public activeProviders: client.Gauge;

  constructor() {
    this.collectDefaultMetrics({ register: this.registry });

    this.rpcRequestsTotal = new client.Counter({
      name: 'rpc_requests_total',
      help: 'Total number of RPC requests received',
      labelNames: ['method', 'provider', 'status'],
    });
    this.cacheHitsTotal = new client.Counter({ name: 'rpc_cache_hits_total', help: 'Total number of cache hits' });
    this.cacheMissesTotal = new client.Counter({ name: 'rpc_cache_misses_total', help: 'Total number of cache misses' });
    this.errorRateByType = new client.Counter({
      name: 'rpc_error_rate_by_type',
      help: 'Number of errors by type (Network vs Provider)',
      labelNames: ['provider', 'type'],
    });
    this.routingStrategyDistribution = new client.Counter({
      name: 'rpc_routing_strategy_distribution',
      help: 'Distribution of requests by routing strategy',
      labelNames: ['strategy'],
    });
    this.providerHealthStatus = new client.Gauge({
      name: 'provider_health_status',
      help: 'Health status of a provider (1=healthy, 0=unhealthy)',
      labelNames: ['provider'],
    });
    this.circuitBreakerState = new client.Gauge({
      name: 'provider_circuit_breaker_state',
      help: 'State of the circuit breaker (0=CLOSED, 1=OPEN, 2=HALF_OPEN)',
      labelNames: ['provider'],
    });
    this.cacheHitRate = new client.Gauge({
      name: 'rpc_cache_hit_rate',
      help: 'The ratio of cache hits to total cacheable requests',
    });
    this.activeProviders = new client.Gauge({
      name: 'system_active_providers',
      help: 'Total number of providers currently in the pool',
    });

    this.registry.registerMetric(this.rpcRequestsTotal);
    this.registry.registerMetric(this.cacheHitsTotal);
    this.registry.registerMetric(this.cacheMissesTotal);
    this.registry.registerMetric(this.errorRateByType);
    this.registry.registerMetric(this.routingStrategyDistribution);
    this.registry.registerMetric(this.providerHealthStatus);
    this.registry.registerMetric(this.circuitBreakerState);
    this.registry.registerMetric(this.cacheHitRate);
    this.registry.registerMetric(this.activeProviders);

    logger.info('📊 MetricsService initialized with all metrics');
  }

  public async updateCacheHitRate() {
    const hits = (await this.cacheHitsTotal.get()).values[0]?.value || 0;
    const misses = (await this.cacheMissesTotal.get()).values[0]?.value || 0;
    const total = hits + misses;
    const rate = total === 0 ? 0 : (hits / total);
    this.cacheHitRate.set(rate);
  }
}

export const metricsService = new MetricsService();
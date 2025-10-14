// server/src/services/AlertingService.ts
import { metricsService } from './MetricsService';
import logger from '../utils/logger';

class AlertingService {
  private timer: NodeJS.Timeout | null = null;

  constructor() {
    logger.info('🚨 AlertingService initialized');
    this.start();
  }

  public start() {
    if (this.timer) {
      clearInterval(this.timer);
    }
    // Check for alerts every 30 seconds
    this.timer = setInterval(() => {
      this.checkForAlerts();
    }, 30000);
  }

  private async checkForAlerts() {
    try {
      const activeProvidersMetric = await metricsService.activeProviders.get();
      const activeProviders = activeProvidersMetric.values[0]?.value || 0;

      if (activeProviders === 0) {
        logger.fatal('CRITICAL ALERT: All providers are unhealthy!');
      } else if (activeProviders === 1) {
        logger.warn('WARNING ALERT: Only 1 provider is remaining healthy.');
      }

      const cacheHitRateMetric = await metricsService.cacheHitRate.get();
      const cacheHitRate = cacheHitRateMetric.values[0]?.value || 0;
      if (cacheHitRate < 0.2) { // Example threshold: 20%
        logger.warn(`WARNING ALERT: Cache hit rate is below threshold (${(cacheHitRate * 100).toFixed(1)}%)`);
      }

      // Note: Latency and error rate checks are more complex and would ideally be
      // handled by Prometheus/Grafana, but this demonstrates the concept.

    } catch (error) {
      logger.error(error, 'Error checking for alerts');
    }
  }
}

export const alertingService = new AlertingService();
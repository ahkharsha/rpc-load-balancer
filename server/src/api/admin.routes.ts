// server/src/api/admin.routes.ts
import { Router } from 'express';
import { providerManager } from '../services/ProviderManager';
import { systemState } from '../core/SystemState';
import { healthChecker } from '../core/HealthChecker';
import { cachingService } from '../services/CachingService';
import { metricsService } from '../services/MetricsService';
import logger from '../utils/logger';

export const adminRouter = Router();

// --- Provider Management ---
adminRouter.get('/providers', async (req, res) => {
  const providers = await providerManager.getProviders();
  res.status(200).json(providers);
});

adminRouter.post('/providers', (req, res) => {
  try {
    const { id, url, weight } = req.body;
    if (!id || !url || weight === undefined) {
      return res.status(400).json({ error: 'Missing required fields: id, url, weight' });
    }
    const newProvider = providerManager.addProvider({ id, url, weight: Number(weight) });
    res.status(201).json(newProvider);
  } catch (error: any) {
    res.status(409).json({ error: error.message });
  }
});

adminRouter.delete('/providers/:id', async (req, res) => {
    const { id } = req.params;
    const success = await providerManager.removeProvider(id);
    if (!success) {
      return res.status(404).json({ error: `Provider with id '${id}' not found.` });
    }
    res.status(204).send();
});

adminRouter.put('/providers/:id/weight', (req, res) => {
  const { id } = req.params;
  const { weight } = req.body;
  if (weight === undefined) {
    return res.status(400).json({ error: 'Missing required field: weight' });
  }
  const updatedProvider = providerManager.updateProviderWeight(id, Number(weight));
  if (!updatedProvider) {
    return res.status(404).json({ error: `Provider with id '${id}' not found.` });
  }
  res.status(200).json(updatedProvider);
});

adminRouter.post('/providers/:id/toggle', (req, res) => {
  const { id } = req.params;
  const { enabled } = req.body;
  if (enabled === undefined) {
    return res.status(400).json({ error: 'Missing required field: enabled' });
  }
  const updatedProvider = providerManager.toggleProvider(id, enabled);
  if (!updatedProvider) {
    return res.status(404).json({ error: `Provider with id '${id}' not found.` });
  }
  res.status(200).json(updatedProvider);
});

// --- System Configuration ---
adminRouter.get('/config', (req, res) => {
    const config = systemState.getConfig();
    res.status(200).json(config);
});

adminRouter.put('/config/routing', (req, res) => {
    const { strategy } = req.body;
    logger.info({ newStrategy: strategy, correlationId: req.headers['x-correlation-id'] }, 'CONFIG UPDATE: Routing strategy changed');
    systemState.setRoutingStrategy(strategy);
    res.status(200).json(systemState.getConfig());
});

adminRouter.put('/config/circuitbreaker/threshold', (req, res) => {
    const { threshold } = req.body;
    logger.info({ newThreshold: threshold, correlationId: req.headers['x-correlation-id'] }, 'CONFIG UPDATE: Circuit breaker threshold changed');
    systemState.setCircuitBreakerThreshold(Number(threshold));
    res.status(200).json(systemState.getConfig());
});

adminRouter.put('/config/circuitbreaker/recovery', (req, res) => {
    const { timeout } = req.body;
    logger.info({ newTimeout: timeout, correlationId: req.headers['x-correlation-id'] }, 'CONFIG UPDATE: Circuit breaker recovery timeout changed');
    systemState.setCircuitBreakerRecoveryTimeout(Number(timeout));
    res.status(200).json(systemState.getConfig());
});

adminRouter.put('/config/healthcheck', (req, res) => {
    const { interval } = req.body;
    logger.info({ newInterval: interval, correlationId: req.headers['x-correlation-id'] }, 'CONFIG UPDATE: Health check interval changed');
    systemState.setHealthCheckInterval(Number(interval));
    healthChecker.restart(); 
    res.status(200).json(systemState.getConfig());
});

// --- System Stats ---
adminRouter.get('/errors', async (req, res) => {
    const errors = await systemState.getErrors();
    res.status(200).json(errors);
});

adminRouter.get('/stats/cache', async (req, res) => {
  const [hits, misses] = await Promise.all([
    cachingService.getHits(),
    cachingService.getMisses()
  ]);
  const total = hits + misses;
  const hitRate = total > 0 ? (hits / total) : 0;
  res.status(200).json({ hits, misses, hitRate });
});

adminRouter.get('/stats/requests', async (req, res) => {
  const { values } = await metricsService.rpcRequestsTotal.get();
  // Aggregate counts by method
  const requestsByMethod = values.reduce((acc, metric) => {
    const method = metric.labels.method || 'unknown';
    acc[method] = (acc[method] || 0) + metric.value;
    return acc;
  }, {} as Record<string, number>);

  res.status(200).json(requestsByMethod);
});
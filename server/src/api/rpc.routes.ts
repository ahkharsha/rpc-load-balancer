// server/src/api/rpc.routes.ts
import { Router, Request, Response, NextFunction } from 'express';
import axios from 'axios';
import { providerManager } from '../services/ProviderManager';
import { cachingService } from '../services/CachingService';
import { routingService } from '../core/RoutingService';
import { systemState } from '../core/SystemState';
import logger from '../utils/logger';
import { metricsService } from '../services/MetricsService';
import { Provider } from '../types';

export const rpcRouter = Router();

// --- Cache Middleware ---
const cacheMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  const { method, params } = req.body;
  
  if (!cachingService.isCacheable(method) || (params && params.includes('latest'))) {
    return next();
  }

  const cacheKey = cachingService.generateCacheKey(method, params);
  const cacheResponse = await cachingService.get(cacheKey);

  switch (cacheResponse.type) {
    case 'HIT':
      return res.status(200).json(cacheResponse.result);
    case 'MISS':
      res.locals.cacheKey = cacheKey;
      return next();
  }
};

// --- Main Handler with Full Retry Loop ---
const rpcHandler = async (req: Request, res: Response) => {
  const requestBody = req.body;
  const { cacheKey } = res.locals;
  const correlationId = req.headers['x-correlation-id'];

  let healthyProviders = providerManager.getHealthyProviders();

  if (healthyProviders.length === 0) {
    logger.error({ correlationId }, 'Service Unavailable: No healthy providers available.');
    return res.status(503).json({ error: 'Service Unavailable: No healthy providers' });
  }

  // Use a shuffled list of providers to try, respecting the routing strategy
  // by trying the first one selected by the strategy first.
  const firstProvider = routingService.getNextProvider();
  if (!firstProvider) {
      logger.error({ correlationId }, 'Routing service returned no provider despite healthy providers existing.');
      return res.status(503).json({ error: 'Service Unavailable: Routing error' });
  }
  
  // Create a unique, shuffled list of providers to try, starting with the one selected by the router.
  const providersToTry = [
    firstProvider,
    ...healthyProviders.filter(p => p.id !== firstProvider.id).sort(() => Math.random() - 0.5)
  ];
  
  for (const provider of providersToTry) {
    logger.info({ provider: provider.id, method: requestBody.method, correlationId }, `Routing request (Strategy: ${systemState.getConfig().routingStrategy})`);

    try {
      const response = await axios.post(provider.url, requestBody, { headers: { 'Content-Type': 'application/json' }, timeout: 8000 });
      
      metricsService.rpcRequestsTotal.labels(requestBody.method, provider.id, 'success').inc();
      providerManager.recordSuccess(provider.id);
      
      if (cacheKey) {
        const blockParam = requestBody.params?.[0];
        const isFinalized = requestBody.method === 'eth_getBlockByNumber' && blockParam !== 'pending' && blockParam !== 'latest';
        const ttl = isFinalized ? 86400 * 100 : 12;
        cachingService.set(cacheKey, response.data, ttl);
        logger.info({ key: cacheKey, correlationId }, `Result stored in cache.`);
      }

      return res.status(response.status).json(response.data);

    } catch (error: any) {
      const errorType = error.code === 'ECONNABORTED' || !error.response ? 'NETWORK' : 'PROVIDER';
      logger.error({ err: error.message, provider: provider.id, type: errorType, correlationId }, `Error with provider`);
      
      metricsService.rpcRequestsTotal.labels(requestBody.method, provider.id, 'failure').inc();
      providerManager.recordFailure(provider.id, errorType);
      systemState.addError({ provider: provider.id, method: requestBody.method, error: error.message, type: errorType, timestamp: new Date().toISOString() });
      
      logger.warn({ provider: provider.id, correlationId }, 'Request failed. Retrying with next available provider...');
    }
  }

  // If the loop completes without returning, all providers have failed.
  logger.error({ correlationId }, "All providers failed to process the request.");
  if (!res.headersSent) {
    res.status(500).json({ error: 'All providers failed to process the request.' });
  }
};

rpcRouter.post('/', cacheMiddleware, rpcHandler);
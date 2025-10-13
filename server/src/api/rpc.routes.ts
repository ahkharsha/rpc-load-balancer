// server/src/api/rpc.routes.ts
import { Router, Request, Response, NextFunction } from 'express';
import axios from 'axios';
import { providerManager } from '../services/ProviderManager';
import { cachingService } from '../services/CachingService';
import { routingService } from '../core/RoutingService';
import { config } from '../config';
import { metricsService } from '../services/MetricsService';
import logger from '../utils/logger'; // 👈 ADD THIS IMPORT

export const rpcRouter = Router();

const cacheMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  const { method, params } = req.body;
  if (!cachingService.isCacheable(method) || (params && params.includes('latest'))) {
    return next();
  }
  const cacheKey = cachingService.generateCacheKey(method, params);
  const cachedResult = await cachingService.get(cacheKey);
  if (cachedResult) {
    metricsService.cacheHitsTotal.inc();
    return res.status(200).json(cachedResult);
  }
  metricsService.cacheMissesTotal.inc();
  res.locals.cacheKey = cacheKey;
  next();
};

const rpcHandler = async (req: Request, res: Response) => {
  const requestBody = req.body;
  const { cacheKey } = res.locals;

  const provider = routingService.getNextProvider();
  if (!provider) {
    return res.status(503).json({ error: 'Service Unavailable: No healthy providers' });
  }

  logger.info({ provider: provider.id, method: requestBody.method }, `Routing request (Strategy: ${config.routingStrategy})`);

  try {
    const response = await axios.post(provider.url, requestBody, {
      headers: { 'Content-Type': 'application/json' },
    });

    metricsService.rpcRequestsTotal.labels(requestBody.method, provider.id, 'success').inc();

    if (cacheKey) {
      const blockParam = requestBody.params[0];
      const isFinalized = requestBody.method === 'eth_getBlockByNumber' && blockParam !== 'pending';
      const ttl = isFinalized ? 86400 * 7 : 12; // 👈 FIX IS HERE
      cachingService.set(cacheKey, response.data, ttl);
      logger.info({ key: cacheKey }, `Result stored in cache.`);
    }
    
    providerManager.recordSuccess(provider.id);
    res.status(response.status).json(response.data);
  } catch (error: any) {
    logger.error({ err: error.message, provider: provider.id }, `Error with provider`);
    
    metricsService.rpcRequestsTotal.labels(requestBody.method, provider.id, 'failure').inc();

    providerManager.recordFailure(provider.id);
    res.status(500).json({ error: 'Error forwarding request to RPC provider' });
  }
};

rpcRouter.post('/', cacheMiddleware, rpcHandler);
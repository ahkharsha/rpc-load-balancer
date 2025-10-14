// server/src/api/rpc.routes.ts
import { Router, Request, Response, NextFunction } from 'express';
import axios from 'axios';
import { providerManager } from '../services/ProviderManager';
import { cachingService } from '../services/CachingService';
import { routingService } from '../core/RoutingService';
import { systemState } from '../core/SystemState';
import logger from '../utils/logger';
import { metricsService } from '../services/MetricsService';
import { config } from '../config';

export const rpcRouter = Router();

// --- Cache Middleware ---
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


// --- Main Handler with Retry Logic ---
const rpcHandler = async (req: Request, res: Response) => {
  const requestBody = req.body;
  const { cacheKey } = res.locals;

  const attemptRequest = async (attempt = 1): Promise<any> => {
    // On retry (attempt > 1), ask the routing service for a *different* provider
    const provider = routingService.getNextProvider(attempt > 1);
    
    if (!provider) {
      // If no providers are available even on the first attempt
      if (attempt === 1) {
        logger.error('Service Unavailable: No healthy providers available.');
        // This response will be sent to the client, so we don't throw
        return res.status(503).json({ error: 'Service Unavailable: No healthy providers' });
      }
      // If we've already tried once and still have no providers, it's a fatal error for this request
      throw new Error('All providers failed after retry.');
    }

    logger.info({ provider: provider.id, method: requestBody.method, attempt }, `Routing request (Strategy: ${systemState.getConfig().routingStrategy})`);

    try {
      const response = await axios.post(provider.url, requestBody, { headers: { 'Content-Type': 'application/json' }, timeout: 8000 });
      
      metricsService.rpcRequestsTotal.labels(requestBody.method, provider.id, 'success').inc();
      providerManager.recordSuccess(provider.id);
      
      return response;
    } catch (error: any) {
      // Determine error type
      const errorType = error.code === 'ECONNABORTED' || !error.response ? 'NETWORK' : 'PROVIDER';
      
      logger.error({ err: error.message, provider: provider.id, type: errorType }, `Error with provider`);
      
      metricsService.rpcRequestsTotal.labels(requestBody.method, provider.id, 'failure').inc();
      providerManager.recordFailure(provider.id, errorType);
      systemState.addError({ provider: provider.id, method: requestBody.method, error: error.message, type: errorType, timestamp: new Date().toISOString() });
      
      // Retry logic: attempt a second request if the first one fails
      if (attempt < 2) {
        logger.warn({ provider: provider.id }, 'Request failed. Retrying with another provider...');
        return attemptRequest(attempt + 1);
      }
      
      // If the second attempt also fails, throw the error up
      throw error;
    }
  };

  try {
    const response = await attemptRequest();
    
    // Check if the response was already sent (e.g., in case of no providers)
    if (res.headersSent) {
      return;
    }

    // Handle caching for the successful response
    if (cacheKey) {
        const blockParam = requestBody.params?.[0];
        const isFinalized = requestBody.method === 'eth_getBlockByNumber' && blockParam !== 'pending' && blockParam !== 'latest';
        const ttl = isFinalized ? 86400 * 7 : 12; // 7 days for finalized, 12 seconds for recent
        
        cachingService.set(cacheKey, response.data, ttl);
        logger.info({ key: cacheKey }, `Result stored in cache.`);
    }

    res.status(response.status).json(response.data);
  } catch (finalError: any) {
    if (!res.headersSent) {
      res.status(500).json({ error: 'All providers failed to process the request.' });
    }
  }
};


rpcRouter.post('/', cacheMiddleware, rpcHandler);
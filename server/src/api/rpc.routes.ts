// server/src/api/rpc.routes.ts
import { Router, Request, Response, NextFunction } from 'express';
import axios from 'axios';
import { providerManager } from '../services/ProviderManager';
import { cachingService } from '../services/CachingService';
import { routingService } from '../core/RoutingService'; // 👈 Import the new service
import { config } from '../config'; // 👈 Import config (adjust path if needed)

export const rpcRouter = Router();

// Caching Middleware (no changes here)
const cacheMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  const { method, params } = req.body;
  if (!cachingService.isCacheable(method) || (params && params.includes('latest'))) {
    return next();
  }
  const cacheKey = cachingService.generateCacheKey(method, params);
  const cachedResult = await cachingService.get(cacheKey);
  if (cachedResult) {
    return res.status(200).json(cachedResult);
  }
  res.locals.cacheKey = cacheKey;
  next();
};

// Main RPC Handler (now much simpler)
const rpcHandler = async (req: Request, res: Response) => {
  const requestBody = req.body;
  const { cacheKey } = res.locals;

  // 1. Get the next provider from our dedicated service
  const provider = routingService.getNextProvider();

  if (!provider) {
    return res.status(503).json({ error: 'Service Unavailable: No healthy providers' });
  }

  console.log(`Routing request for method '${requestBody.method}' to provider -> ${provider.id} (Strategy: ${config.routingStrategy})`);

  try {
    const response = await axios.post(provider.url, requestBody, {
      headers: { 'Content-Type': 'application/json' },
    });

    if (cacheKey) {
      const blockParam = requestBody.params[0];
      const isFinalized = requestBody.method === 'eth_getBlockByNumber' && blockParam !== 'pending';
      const ttl = isFinalized ? 86400 * 7 : 12;
      cachingService.set(cacheKey, response.data, ttl);
      console.log(`💾 Result for key ${cacheKey} stored in cache.`);
    }
    
    // On a successful request, we should tell the provider manager.
    // This is useful for HALF_OPEN state recovery.
    providerManager.recordSuccess(provider.id);

    res.status(response.status).json(response.data);
  } catch (error: any) {
    console.error(`❌ Error with provider ${provider.id}:`, error.message);
    providerManager.recordFailure(provider.id);
    res.status(500).json({ error: 'Error forwarding request to RPC provider' });
  }
};

rpcRouter.post('/', cacheMiddleware, rpcHandler);
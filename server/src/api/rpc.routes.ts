// server/src/api/rpc.routes.ts
import { Router, Request, Response, NextFunction } from 'express';
import axios from 'axios';
import { providerManager } from '../services/ProviderManager';
import { cachingService } from '../services/CachingService'; // 👈 Import the caching service

export const rpcRouter = Router();

let currentIndex = 0;

// Caching Middleware
const cacheMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  const { method, params } = req.body;

  // 1. Check if the method is cacheable
  if (!cachingService.isCacheable(method) || (params && params.includes('latest'))) {
    return next(); // If not, skip to the next middleware (the router)
  }

  // 2. Generate a unique key and check the cache
  const cacheKey = cachingService.generateCacheKey(method, params);
  const cachedResult = await cachingService.get(cacheKey);

  // 3. If a result is found in the cache (a "hit"), return it immediately
  if (cachedResult) {
    return res.status(200).json(cachedResult);
  }

  // 4. If it's a "miss", attach the key to the response object for later use
  // and proceed to the main router logic.
  res.locals.cacheKey = cacheKey;
  next();
};

// Main RPC Handler
const rpcHandler = async (req: Request, res: Response) => {
  const requestBody = req.body;
  const { cacheKey } = res.locals; // Get the cache key if it exists

  const healthyProviders = providerManager.getHealthyProviders();
  if (healthyProviders.length === 0) {
    return res.status(503).json({ error: 'Service Unavailable: No healthy providers' });
  }

  const provider = healthyProviders[currentIndex % healthyProviders.length];
  currentIndex++;

  console.log(`Routing request for method '${requestBody.method}' to provider -> ${provider.id}`);

  try {
    const response = await axios.post(provider.url, requestBody, {
      headers: { 'Content-Type': 'application/json' },
    });

    // If the request was successful AND it was a cacheable request, store the result
    if (cacheKey) {
      // For finalized blocks, we can use a very long TTL
      // A simple check: if getBlockByNumber and block is not 'pending'
      const blockParam = requestBody.params[0];
      const isFinalized = requestBody.method === 'eth_getBlockByNumber' && blockParam !== 'pending';
      const ttl = isFinalized ? 86400 * 7 : 12; // 7 days for finalized, 12 seconds (one block time) for recent

      cachingService.set(cacheKey, response.data, ttl);
      console.log(`💾 Result for key ${cacheKey} stored in cache.`);
    }

    // Send the response back to the client
    res.status(response.status).json(response.data);

  } catch (error: any) {
    console.error(`❌ Error with provider ${provider.id}:`, error.message);
    providerManager.recordFailure(provider.id);
    res.status(500).json({ error: 'Error forwarding request to RPC provider' });
  }
};

// Apply the middleware and the handler to the POST route
rpcRouter.post('/', cacheMiddleware, rpcHandler);
// server/src/api/rpc.routes.ts
import { Router } from 'express';
import axios from 'axios';
import { providerManager } from '../services/ProviderManager';

export const rpcRouter = Router();

let currentIndex = 0;

rpcRouter.post('/', async (req, res) => {
  const requestBody = req.body;

  // --- Smart Routing Logic ---
  // 1. Get only the providers that are currently healthy and not tripped
  const healthyProviders = providerManager.getHealthyProviders();

  if (healthyProviders.length === 0) {
    console.error('🚨 No healthy providers available!');
    return res.status(503).json({ error: 'Service Unavailable: No healthy providers' });
  }

  // 2. Select a provider using round-robin on the *healthy* list
  const provider = healthyProviders[currentIndex % healthyProviders.length];
  currentIndex++;

  console.log(`Routing request for method '${requestBody.method}' to healthy provider -> ${provider.id}`);

  try {
    const response = await axios.post(provider.url, requestBody, {
      headers: { 'Content-Type': 'application/json' },
    });
    res.status(response.status).json(response.data);
  } catch (error: any) {
    console.error(`❌ Error with provider ${provider.id}:`, error.message);
    // Tell the provider manager that this request failed
    providerManager.recordFailure(provider.id); // 👈 This is the modified line
    res.status(500).json({ error: 'Error forwarding request to RPC provider' });
  }
});
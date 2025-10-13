// server/src/api/admin.routes.ts
import { Router } from 'express';
import { providerManager } from '../services/ProviderManager';

export const adminRouter = Router();

// This endpoint returns the real-time status of all providers
adminRouter.get('/providers', (req, res) => {
  const providers = providerManager.getProviders();
  res.status(200).json(providers);
});
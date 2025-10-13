// server/src/api/admin.routes.ts
import { Router } from 'express';
import { providerManager } from '../services/ProviderManager';

export const adminRouter = Router();

// GET /admin/providers - View all provider statuses
adminRouter.get('/providers', (req, res) => {
  const providers = providerManager.getProviders();
  res.status(200).json(providers);
});

// POST /admin/providers - Add a new provider
adminRouter.post('/providers', (req, res) => {
  try {
    const { id, url, weight } = req.body;
    if (!id || !url || weight === undefined) {
      return res.status(400).json({ error: 'Missing required fields: id, url, weight' });
    }
    const newProvider = providerManager.addProvider({ id, url, weight: Number(weight) });
    res.status(201).json(newProvider);
  } catch (error: any) {
    res.status(409).json({ error: error.message }); // 409 Conflict if ID exists
  }
});

// PUT /admin/providers/:id/weight - Update a provider's weight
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

// POST /admin/providers/:id/toggle - Manually enable or disable a provider
adminRouter.post('/providers/:id/toggle', (req, res) => {
  const { id } = req.params;
  const { enabled } = req.body; // Expects a boolean: true or false
  if (enabled === undefined) {
    return res.status(400).json({ error: 'Missing required field: enabled' });
  }
  const updatedProvider = providerManager.toggleProvider(id, enabled);
  if (!updatedProvider) {
    return res.status(404).json({ error: `Provider with id '${id}' not found.` });
  }
  res.status(200).json(updatedProvider);
});
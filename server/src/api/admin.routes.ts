// server/src/api/admin.routes.ts
import { Router } from 'express';
import { providerManager } from '../services/ProviderManager';
import { systemState } from '../core/SystemState';
import { healthChecker } from '../core/HealthChecker';

export const adminRouter = Router();

// --- Provider Management ---
adminRouter.get('/providers', (req, res) => {
  const providers = providerManager.getProviders();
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

adminRouter.delete('/providers/:id', (req, res) => {
    const { id } = req.params;
    const success = providerManager.removeProvider(id);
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
    systemState.setRoutingStrategy(req.body.strategy);
    res.status(200).json(systemState.getConfig());
});

adminRouter.put('/config/circuitbreaker', (req, res) => {
    systemState.setCircuitBreakerThreshold(Number(req.body.threshold));
    res.status(200).json(systemState.getConfig());
});

adminRouter.put('/config/healthcheck', (req, res) => {
    systemState.setHealthCheckInterval(Number(req.body.interval));
    healthChecker.restart(); 
    res.status(200).json(systemState.getConfig());
});

// --- System Stats ---
adminRouter.get('/errors', (req, res) => {
    const errors = systemState.getErrors();
    res.status(200).json(errors);
});
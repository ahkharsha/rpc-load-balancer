// client/src/services/api.ts
import axios from 'axios';
import { Provider, SystemConfig, ApiError, RoutingStrategy, CacheStats, RequestStats } from '../types';

// In production, we use the full URL from the environment variable.
// In development, we use the '/api' proxy configured in next.config.ts.
const baseURL = process.env.NODE_ENV === 'production'
  ? (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/+$/, '')
  : '/api';

const apiClient = axios.create({
  baseURL: baseURL,
});


// --- Data Fetching ---
// ... existing code ...
export const getProviders = async (): Promise<Provider[]> => {
  const { data } = await apiClient.get('/admin/providers');
  return data;
};

export const getSystemConfig = async (): Promise<SystemConfig> => {
    const { data } = await apiClient.get('/admin/config');
    return data;
};

export const getErrors = async (): Promise<ApiError[]> => {
    const { data } = await apiClient.get('/admin/errors');
    return data;
};

// --- NEW ---
export const getCacheStats = async (): Promise<CacheStats> => {
  const { data } = await apiClient.get('/admin/stats/cache');
  return data;
};

export const getRequestStats = async (): Promise<RequestStats> => {
  const { data } = await apiClient.get('/admin/stats/requests');
  return data;
};


// --- Actions ---
export const addProvider = async (provider: { id: string, url: string, weight: number }): Promise<Provider> => {
  const { data } = await apiClient.post('/admin/providers', provider);
  return data;
};

export const removeProvider = async (id: string): Promise<void> => {
  await apiClient.delete(`/admin/providers/${id}`);
};

export const updateProviderWeight = async (id: string, weight: number): Promise<Provider> => {
  const { data } = await apiClient.put(`/admin/providers/${id}/weight`, { weight });
  return data;
};

export const toggleProvider = async (id: string, enabled: boolean): Promise<Provider> => {
  const { data } = await apiClient.post(`/admin/providers/${id}/toggle`, { enabled });
  return data;
};

export const updateRoutingStrategy = async (strategy: RoutingStrategy): Promise<SystemConfig> => {
    const { data } = await apiClient.put('/admin/config/routing', { strategy });
    return data;
};

export const updateCircuitBreakerThreshold = async (threshold: number): Promise<SystemConfig> => {
    const { data } = await apiClient.put('/admin/config/circuitbreaker/threshold', { threshold });
    return data;
};

export const setHealthCheckInterval = async (interval: number): Promise<SystemConfig> => {
    const { data } = await apiClient.put('/admin/config/healthcheck', { interval });
    return data;
};

export const updateCircuitBreakerRecoveryTimeout = async (timeout: number): Promise<SystemConfig> => {
    const { data } = await apiClient.put('/admin/config/circuitbreaker/recovery', { timeout });
    return data;
};
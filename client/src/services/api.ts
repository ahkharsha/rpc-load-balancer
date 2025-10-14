// client/src/services/api.ts
import axios from 'axios';
import { ApiError, Provider, SystemConfig, RoutingStrategy } from '../types';

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
});

// --- Data Fetching ---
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
    const { data } = await apiClient.put('/admin/config/circuitbreaker', { threshold });
    return data;
};

export const setHealthCheckInterval = async (interval: number): Promise<SystemConfig> => {
    const { data } = await apiClient.put('/admin/config/healthcheck', { interval });
    return data;
};
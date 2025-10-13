// client/src/services/api.ts
import axios from 'axios';
import { Provider } from '../types';

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
});

export const getProviders = async (): Promise<Provider[]> => {
  try {
    const response = await apiClient.get('/admin/providers');
    return response.data;
  } catch (error) {
    console.error("Failed to fetch provider data:", error);
    return [];
  }
};

export const toggleProvider = async (id: string, enabled: boolean): Promise<Provider> => {
  const response = await apiClient.post(`/admin/providers/${id}/toggle`, { enabled });
  return response.data;
};
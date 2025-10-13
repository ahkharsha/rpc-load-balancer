// client/src/services/api.ts
import axios from 'axios';
import { Provider } from '../types';

const apiClient = axios.create({
  baseURL: 'http://localhost:3001', // Your server's URL
});

// 👇 This now fetches REAL data from your backend
export const getProviders = async (): Promise<Provider[]> => {
  try {
    const response = await apiClient.get('/admin/providers');
    return response.data;
  } catch (error) {
    console.error("Failed to fetch provider data:", error);
    return []; // Return an empty array on error
  }
};
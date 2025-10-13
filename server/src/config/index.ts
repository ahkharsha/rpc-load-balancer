// server/src/config/index.ts
import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: process.env.PORT || 3001,
  providers: [
    {
      id: 'alchemy',
      url: '',
      weight: 50,
    },
    {
      id: 'infura',
      url: process.env.INFURA_URL || '',
      weight: 50,
    },
  ],
  healthCheck: {
    interval: 10000, // ms
  },
  circuitBreaker: {
    failureThreshold: 5, // 5 consecutive failures to trip
    recoveryTimeout: 30000, // 30 seconds to wait before trying again
  },
};
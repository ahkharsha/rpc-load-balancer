// server/src/config/index.ts
import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: process.env.PORT || 3001,
  routingStrategy: 'WEIGHTED', // Can be 'ROUND_ROBIN' or 'WEIGHTED'
  providers: [
    {
      id: 'alchemy',
      url: process.env.ALCHEMY_URL || '',
      weight: 90, // Give Alchemy a high weight
    },
    {
      id: 'infura',
      url: process.env.INFURA_URL || '',
      weight: 10, // Give Infura a low weight
    },
  ],
  healthCheck: {
    interval: 10000, // ms
  },
  circuitBreaker: {
    failureThreshold: 5,
    recoveryTimeout: 30000,
  },
};
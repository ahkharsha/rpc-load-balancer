// server/src/index.ts

/**
 * Ethereum RPC Load Balancer
 *
 * Author: A Harsha Kumar (22BCE1728)
 * Institution: Vellore Institute of Technology (VIT), Chennai
 */

import express from 'express';
import cors from 'cors';
import { config } from './config';
import { rpcRouter } from './api/rpc.routes';
import { adminRouter } from './api/admin.routes';
import './core/HealthChecker'; // This import starts the health checks

const main = async () => {
  const app = express();

  // Middlewares
  app.use(cors()); // Allows requests from your frontend
  app.use(express.json()); // Parses incoming JSON requests

  // Health check endpoint for the server itself
  app.get('/health', (req, res) => {
    res.status(200).send('OK');
  });

  // API Routes
  app.use('/', rpcRouter); // All RPC traffic will go here
  app.use('/admin', adminRouter); // Admin endpoints for the dashboard

  app.listen(config.port, () => {
    console.log(`✅ Server listening on http://localhost:${config.port}`);
  });
};

main().catch((err) => {
  console.error('💥 Failed to start server:', err);
});
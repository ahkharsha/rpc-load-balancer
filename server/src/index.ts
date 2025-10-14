// server/src/index.ts
import express from 'express';
import cors from 'cors';
import { nanoid } from 'nanoid';
import { config } from './config';
import { rpcRouter } from './api/rpc.routes';
import { adminRouter } from './api/admin.routes';
import logger, { httpLogger } from './utils/logger';
import { metricsService } from './services/MetricsService';
import './core/HealthChecker';
import './services/AlertingService'; // Import to start the alerting service

const main = async () => {
  const app = express();

  // Middleware to add Correlation ID
  app.use((req, res, next) => {
    const correlationId = req.headers['x-correlation-id'] || nanoid();
    req.headers['x-correlation-id'] = correlationId;
    res.setHeader('x-correlation-id', correlationId);
    next();
  });

  app.use(httpLogger);
  app.use(cors({ origin: '*' }));
  app.use(express.json());

  app.get('/health', (req, res) => res.status(200).send('OK'));

  app.get('/metrics', async (req, res) => {
    res.setHeader('Content-Type', metricsService.registry.contentType);
    res.end(await metricsService.registry.metrics());
  });

  app.use('/', rpcRouter);
  app.use('/admin', adminRouter);

  app.listen(config.port, () => {
    logger.info(`✅ Server listening on http://localhost:${config.port}`);
  });
};

main().catch((err) => {
  logger.error(err, '💥 Failed to start server:');
});
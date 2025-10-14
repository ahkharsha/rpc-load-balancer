// server/src/index.ts
import express from 'express';
import cors from 'cors';
import { config } from './config';
import { rpcRouter } from './api/rpc.routes';
import { adminRouter } from './api/admin.routes';
import logger, { httpLogger } from './utils/logger';
import { metricsService } from './services/MetricsService'; // 👈 Import metrics
import './core/HealthChecker';

const main = async () => {
  const app = express();

  app.use(httpLogger);
  app.use(
    cors({
      origin: [
        'http://localhost:3000',
        'https://22bce1728-luganodes-lb.vercel.app',
      ],
    })
  );
  app.use(express.json());

  app.get('/health', (req, res) => res.status(200).send('OK'));

  // 🔽 Add the metrics endpoint 🔽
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
// server/src/utils/logger.ts
import pino from 'pino';
import pinoHttp from 'pino-http';

const logger =
  process.env.NODE_ENV !== 'production'
    ? pino({
        level: 'info',
        transport: {
          target: 'pino-pretty',
          options: {
            colorize: true,
            ignore: 'pid,hostname',
            translateTime: 'SYS:yyyy-mm-dd HH:MM:ss',
          },
        },
      })
    : pino({ level: 'info' });

export const httpLogger = pinoHttp({
  logger,
  // Define custom serializers
  serializers: {
    req(req) {
      return {
        id: req.headers['x-correlation-id'],
        method: req.method,
        url: req.url,
      };
    },
    res(res) {
      return {
        statusCode: res.statusCode,
      };
    },
  },
});

export default logger;
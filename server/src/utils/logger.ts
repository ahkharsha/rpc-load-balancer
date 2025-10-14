// server/src/utils/logger.ts
import pino from 'pino';
import pinoHttp from 'pino-http';

const logger =
  process.env.NODE_ENV !== 'production'
    ? pino({
        level: 'info',
        transport: {
          target: 'pino-pretty', // Makes logs readable in development
          options: {
            colorize: true,
            ignore: 'pid,hostname',
            translateTime: 'SYS:yyyy-mm-dd HH:MM:ss',
          },
        },
      })
    : pino({ level: 'info' });

export const httpLogger = pinoHttp({ logger });
export default logger;
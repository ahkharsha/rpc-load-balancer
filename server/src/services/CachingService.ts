// server/src/services/CachingService.ts
import Redis from 'ioredis';
import { metricsService } from './MetricsService';

const CACHEABLE_METHODS = new Set([
  'eth_getBlockByNumber',
  'eth_getBlockByHash',
  'eth_getTransactionByHash',
  'eth_getTransactionReceipt',
  'eth_getLogs',
]);

const CACHE_HITS_KEY = 'cache:hits';
const CACHE_MISSES_KEY = 'cache:misses';

class CachingService {
  // Make the Redis instance public
  public redis: Redis;

  constructor() {
    const redisUrl = process.env.REDIS_URL;
    if (!redisUrl) {
      console.error("FATAL: REDIS_URL is not defined. Caching service cannot start.");
      throw new Error("REDIS_URL is not defined.");
    }

    const isProduction = process.env.NODE_ENV === 'production';
    const redisOptions = isProduction 
      ? { tls: { rejectUnauthorized: false } } 
      : {};

    this.redis = new Redis(redisUrl, redisOptions);
    console.log('💾 CachingService connecting to Redis...');

    this.redis.on('error', (err) => {
      console.error('Redis connection error:', err);
    });

    this.redis.on('connect', () => {
      console.log('Successfully connected to Redis.');
    });
  }

  isCacheable(method: string): boolean {
    return CACHEABLE_METHODS.has(method);
  }

  generateCacheKey(method: string, params: any[]): string {
    return `${method}:${JSON.stringify(params)}`;
  }

  async get(key: string): Promise<{ result: any | null, type: 'HIT' | 'MISS' }> {
    const cachedResult = await this.redis.get(key);

    if (cachedResult) {
      console.log(`⚡ Cache HIT for key: ${key}`);
      await this.redis.incr(CACHE_HITS_KEY);
      metricsService.cacheHitsTotal.inc();
      await metricsService.updateCacheHitRate();
      return { result: JSON.parse(cachedResult), type: 'HIT' };
    } else {
      console.log(`⚪ Cache MISS for key: ${key}`);
      await this.redis.incr(CACHE_MISSES_KEY);
      metricsService.cacheMissesTotal.inc();
      await metricsService.updateCacheHitRate();
      return { result: null, type: 'MISS' };
    }
  }

  async set(key: string, value: any, ttl: number = 3600): Promise<void> {
    await this.redis.set(key, JSON.stringify(value), 'EX', ttl);
  }

  async getHits(): Promise<number> {
    const hits = await this.redis.get(CACHE_HITS_KEY);
    return hits ? parseInt(hits, 10) : 0;
  }

  async getMisses(): Promise<number> {
    const misses = await this.redis.get(CACHE_MISSES_KEY);
    return misses ? parseInt(misses, 10) : 0;
  }
}

export const cachingService = new CachingService();
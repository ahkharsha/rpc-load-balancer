// server/src/services/CachingService.ts
import Redis from 'ioredis';
import { config } from '../config';

// List of deterministic RPC methods that are safe to cache
const CACHEABLE_METHODS = new Set([
  'eth_getBlockByNumber',
  'eth_getBlockByHash',
  'eth_getTransactionByHash',
  'eth_getTransactionReceipt',
  'eth_getLogs',
]);

class CachingService {
  private redis: Redis;

  constructor() {
    this.redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
    console.log('💾 CachingService connected to Redis');
  }

  // Check if a specific RPC method is eligible for caching
  isCacheable(method: string): boolean {
    return CACHEABLE_METHODS.has(method);
  }

  // Create a unique key for a given RPC request
  generateCacheKey(method: string, params: any[]): string {
    // Simple key: method_name:json_stringified_params
    return `${method}:${JSON.stringify(params)}`;
  }

  // Get a cached response from Redis
  async get(key: string): Promise<any | null> {
    const cachedResult = await this.redis.get(key);
    if (cachedResult) {
      console.log(`⚡ Cache HIT for key: ${key}`);
      return JSON.parse(cachedResult);
    }
    console.log(`⚪ Cache MISS for key: ${key}`);
    return null;
  }

  // Set a response in the Redis cache with a TTL (Time To Live)
  async set(key: string, value: any, ttl: number = 3600): Promise<void> {
    // ttl is in seconds, default to 1 hour
    await this.redis.set(key, JSON.stringify(value), 'EX', ttl);
  }
}

export const cachingService = new CachingService();
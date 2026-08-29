import { redisClient, ensureRedisConnected } from '../config/redis.js';
import { CACHE_TTL } from '../config/env.js';

export async function getOrSetCache(key, fetchFn, ttl = CACHE_TTL) {
  const fullKey = `parrotstream:${key}`;

  // In production / serverless, connect lazily if not already open
  if (process.env.NODE_ENV !== 'test' && !redisClient.isOpen) {
    await ensureRedisConnected();
  }

  if (redisClient.isOpen) {
    try {
      const cached = await redisClient.get(fullKey);
      if (cached) {
        return { data: JSON.parse(cached), fromCache: true };
      }
    } catch (err) {
      console.warn('Cache read failed, fetching fresh data:', err.message || err);
    }
  }

  const data = await fetchFn();

  if (redisClient.isOpen) {
    try {
      await redisClient.set(fullKey, JSON.stringify(data), { EX: ttl });
    } catch (err) {
      console.warn('Cache write failed:', err.message || err);
    }
  }

  return { data, fromCache: false };
}
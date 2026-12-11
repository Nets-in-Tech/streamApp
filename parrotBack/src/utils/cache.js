import { redisClient, ensureRedisConnected } from '../config/redis.js';
import { CACHE_TTL } from '../config/env.js';

const inFlightFetches = new Map();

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

  if (inFlightFetches.has(fullKey)) {
    return inFlightFetches.get(fullKey);
  }

  const fetchPromise = (async () => {
    const data = await fetchFn();

    if (redisClient.isOpen && data !== undefined && data !== null) {
      try {
        await redisClient.set(fullKey, JSON.stringify(data), { EX: ttl });
      } catch (err) {
        console.warn(`Cache write failed for key "${fullKey}":`, err.message || err);
      }
    }

    return { data, fromCache: false };
  })().finally(() => {
    inFlightFetches.delete(fullKey);
  });

  inFlightFetches.set(fullKey, fetchPromise);
  return fetchPromise;
}
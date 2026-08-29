import { createClient } from 'redis';
import { REDIS_URL } from './env.js';

export const redisClient = createClient({
  url: REDIS_URL,
  socket: {
    connectTimeout: 5000,
    reconnectStrategy: (retries) => {
      if (retries > 3) {
        return new Error('Redis max reconnection retries reached');
      }
      return Math.min(retries * 500, 2000);
    },
  },
});

redisClient.on('error', (err) => {
  const errMsg =
    err?.message ||
    (err?.errors && err.errors.map((e) => e.message || e.code).join(', ')) ||
    err?.code ||
    String(err);
  console.error('Redis error:', errMsg);
});

let redisConnectPromise = null;

export async function ensureRedisConnected() {
  if (redisClient.isOpen) return true;
  if (!redisConnectPromise) {
    redisConnectPromise = redisClient
      .connect()
      .then(() => {
        console.log('Redis connected');
        return true;
      })
      .catch((err) => {
        const errMsg =
          err?.message ||
          (err?.errors && err.errors.map((e) => e.message || e.code).join(', ')) ||
          err?.code ||
          String(err);
        console.warn('Redis connection failed — continuing without cache:', errMsg);
        return false;
      })
      .finally(() => {
        redisConnectPromise = null;
      });
  }
  return redisConnectPromise;
}
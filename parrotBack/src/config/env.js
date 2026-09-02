import 'dotenv/config';

export const PORT = process.env.PORT || 5000;
export const TMDB_API_KEY = process.env.TMDB_API_KEY;
export const TMDB_BASE_URL = process.env.TMDB_BASE_URL || 'https://api.themoviedb.org/3';
export const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';
export const CACHE_TTL = 60 * 60; // 1 hour in seconds
export const fronturl = process.env.Frontend_URL || 'http://localhost:5173';

if (!TMDB_API_KEY) {
  console.warn('⚠️ Warning: TMDB_API_KEY is not defined in environment variables.');
}
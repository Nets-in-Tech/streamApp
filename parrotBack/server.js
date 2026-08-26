import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { createClient } from 'redis';
import axios from 'axios';
import { fileURLToPath } from 'url';
import path from 'path';

// ============================================================
// Configuration
// ============================================================
const PORT = process.env.PORT || 5000;
const TMDB_API_KEY = process.env.TMDB_API_KEY;
const TMDB_BASE_URL = process.env.TMDB_BASE_URL || 'https://api.themoviedb.org/3';
const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';
const CACHE_TTL = 60 * 60; // 1 hour in seconds

// ============================================================
// Redis client setup
// ============================================================
const redisClient = createClient({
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

async function ensureRedisConnected() {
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

// ============================================================
// Express app
// ============================================================
const app = express();
app.use(cors());
app.use(express.json());

// ============================================================
// TMDB base request helper
// ============================================================
const tmdb = axios.create({
  baseURL: TMDB_BASE_URL,
  params: { api_key: TMDB_API_KEY, language: 'en-US' },
});

// ============================================================
// Cache helper
// ============================================================
async function getOrSetCache(key, fetchFn, ttl = CACHE_TTL) {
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

// ============================================================
// Validation helpers
// ============================================================
const VALID_MEDIA_TYPES = ['movie', 'tv'];
const VALID_TIME_WINDOWS = ['day', 'week'];

function validateMediaType(mediaType, res) {
  if (!VALID_MEDIA_TYPES.includes(mediaType)) {
    res.status(400).json({
      error: `Invalid media type '${mediaType}'. Must be one of: ${VALID_MEDIA_TYPES.join(', ')}`,
    });
    return false;
  }
  return true;
}

// ============================================================
// API 1: Discover movies/tv shows (based on user choice)
// Supports filters: year, genre, rating (min vote average), page, sort_by
// ============================================================
app.get('/api/discover/:mediaType', async (req, res, next) => {
  try {
    const { mediaType } = req.params;
    if (!validateMediaType(mediaType, res)) return;

    const { year, genre, rating, page, sort_by } = req.query;

    // Build TMDB discover params
    const params = {
      include_adult: false,
      include_video: false,
      page: page ? Number(page) : 1,
      sort_by: sort_by || 'popularity.desc',
    };

    if (year) params.year = year; // works for movie; for tv use first_air_date_year
    if (genre) params.with_genres = genre;
    if (rating) params['vote_average.gte'] = Number(rating);

    // For TV use first_air_date_year instead of year, and map movie genres to TV equivalents
    if (mediaType === 'tv') {
      if (year) {
        delete params.year;
        params.first_air_date_year = year;
      }
      if (genre === '28' || genre === '12') {
        params.with_genres = '10759'; // Action & Adventure
      } else if (genre === '878' || genre === '14') {
        params.with_genres = '10765'; // Sci-Fi & Fantasy
      }
    }

    // Build a unique cache key from media type + all relevant normalized query params
    const cacheKey = `discover:${mediaType}:${JSON.stringify({
      year: params.first_air_date_year || year,
      genre: params.with_genres || genre,
      rating,
      page,
      sort_by,
    })}`;

    const { data, fromCache } = await getOrSetCache(cacheKey, async () => {
      const response = await tmdb.get(`/discover/${mediaType}`, { params });
      return response.data;
    });

    res.json({ fromCache, ...data });
  } catch (err) {
    next(err);
  }
});

// ============================================================
// API 2: Trending movies/tv shows (for hero carousel)
// ============================================================
app.get('/api/trending/:mediaType', async (req, res, next) => {
  try {
    const { mediaType } = req.params;
    if (!validateMediaType(mediaType, res)) return;

    const timeWindow = req.query.time_window || 'day';
    if (!VALID_TIME_WINDOWS.includes(timeWindow)) {
      return res.status(400).json({
        error: `Invalid time_window '${timeWindow}'. Must be one of: ${VALID_TIME_WINDOWS.join(', ')}`,
      });
    }

    const cacheKey = `trending:${mediaType}:${timeWindow}`;

    const { data, fromCache } = await getOrSetCache(cacheKey, async () => {
      const response = await tmdb.get(`/trending/${mediaType}/${timeWindow}`);
      return response.data;
    });

    res.json({ fromCache, ...data });
  } catch (err) {
    next(err);
  }
});

// ============================================================
// API: Latest movies / tv shows (now playing in cinemas / on the air)
// ============================================================
app.get('/api/latest/:mediaType', async (req, res, next) => {
  try {
    const { mediaType } = req.params;
    if (!validateMediaType(mediaType, res)) return;

    const page = req.query.page ? Number(req.query.page) : 1;
    const cacheKey = `latest:${mediaType}:${page}`;

    const { data, fromCache } = await getOrSetCache(cacheKey, async () => {
      const endpoint = mediaType === 'tv' ? '/tv/on_the_air' : '/movie/now_playing';
      const response = await tmdb.get(endpoint, { params: { page } });
      return response.data;
    });

    res.json({ fromCache, ...data });
  } catch (err) {
    next(err);
  }
});

// ============================================================
// API 3: Search movies and tv shows (not based on user choice)
// Returns both movies and tv shows combined
// ============================================================
app.get('/api/search', async (req, res, next) => {
  try {
    const { q, page } = req.query;
    if (!q || !q.trim()) {
      return res.status(400).json({ error: 'Query parameter "q" is required' });
    }

    const cacheKey = `search:${q.trim().toLowerCase()}:${page || 1}`;

    const { data, fromCache } = await getOrSetCache(cacheKey, async () => {
      const pageNum = page ? Number(page) : 1;

      // Fetch both movies and tv shows in parallel
      const [movieRes, tvRes] = await Promise.all([
        tmdb.get('/search/movie', { params: { query: q, page: pageNum } }),
        tmdb.get('/search/tv', { params: { query: q, page: pageNum } }),
      ]);

      const movies = movieRes.data.results || [];
      const tvShows = tvRes.data.results || [];

      // Tag each result with its media type
      const taggedMovies = movies.map((item) => ({ ...item, media_type: 'movie' }));
      const taggedShows = tvShows.map((item) => ({ ...item, media_type: 'tv' }));

      return {
        page: pageNum,
        movies: taggedMovies,
        tv_shows: taggedShows,
        total_movies: movieRes.data.total_results || 0,
        total_tv_shows: tvRes.data.total_results || 0,
      };
    });

    res.json({ fromCache, ...data });
  } catch (err) {
    next(err);
  }
});

// ============================================================
// API 4: Movie & TV Show Detail (with trailer video)
// ============================================================
app.get(['/api/movie/:id', '/api/tv/:id'], async (req, res, next) => {
  try {
    const { id } = req.params;
    const mediaType = req.path.startsWith('/api/tv') ? 'tv' : 'movie';
    if (!id || isNaN(Number(id))) {
      return res.status(400).json({ error: 'Valid ID is required' });
    }

    const cacheKey = `${mediaType}:detail:${id}`;

    const { data, fromCache } = await getOrSetCache(cacheKey, async () => {
      const response = await tmdb.get(`/${mediaType}/${id}`, {
        params: { append_to_response: 'videos' },
      });
      const item = response.data;

      // Find YouTube trailer if available
      const videos = item.videos?.results || [];
      const trailerObj =
        videos.find((v) => v.site === 'YouTube' && v.type === 'Trailer' && v.official) ||
        videos.find((v) => v.site === 'YouTube' && v.type === 'Trailer') ||
        videos.find((v) => v.site === 'YouTube') ||
        null;

      const releaseDate = item.release_date || item.first_air_date || '';

      return {
        id: item.id,
        media_type: mediaType,
        title: item.title || item.name || item.original_title || item.original_name,
        overview: item.overview,
        release_date: releaseDate,
        year: releaseDate ? releaseDate.split('-')[0] : '',
        genres: item.genres || [],
        runtime: item.runtime || (item.episode_run_time && item.episode_run_time[0]) || null,
        vote_average: item.vote_average,
        vote_count: item.vote_count,
        backdrop_path: item.backdrop_path,
        poster_path: item.poster_path,
        tagline: item.tagline,
        trailer: trailerObj
          ? {
            key: trailerObj.key,
            name: trailerObj.name,
            site: trailerObj.site,
          }
          : null,
      };
    });

    res.json({ fromCache, ...data });
  } catch (err) {
    next(err);
  }
});

// ============================================================
// API 5: Movie & TV Cast / Credits
// ============================================================
app.get(['/api/movie/:id/credits', '/api/tv/:id/credits'], async (req, res, next) => {
  try {
    const { id } = req.params;
    const mediaType = req.path.startsWith('/api/tv') ? 'tv' : 'movie';
    if (!id || isNaN(Number(id))) {
      return res.status(400).json({ error: 'Valid ID is required' });
    }

    const cacheKey = `${mediaType}:credits:${id}`;

    const { data, fromCache } = await getOrSetCache(cacheKey, async () => {
      const response = await tmdb.get(`/${mediaType}/${id}/credits`);
      const cast = (response.data.cast || []).slice(0, 20).map((actor) => ({
        id: actor.id,
        name: actor.name,
        character: actor.character,
        profile_path: actor.profile_path,
      }));

      return { id: Number(id), cast };
    });

    res.json({ fromCache, ...data });
  } catch (err) {
    next(err);
  }
});

// ============================================================
// API 6: Movie & TV Recommendations
// ============================================================
app.get(['/api/movie/:id/recommendations', '/api/tv/:id/recommendations'], async (req, res, next) => {
  try {
    const { id } = req.params;
    const mediaType = req.path.startsWith('/api/tv') ? 'tv' : 'movie';
    if (!id || isNaN(Number(id))) {
      return res.status(400).json({ error: 'Valid ID is required' });
    }

    const cacheKey = `${mediaType}:recommendations:${id}`;

    const { data, fromCache } = await getOrSetCache(cacheKey, async () => {
      const response = await tmdb.get(`/${mediaType}/${id}/recommendations`);
      const results = (response.data.results || []).map((m) => ({
        id: m.id,
        title: m.title || m.name,
        poster_path: m.poster_path,
        backdrop_path: m.backdrop_path,
        vote_average: m.vote_average,
        release_date: m.release_date || m.first_air_date,
        media_type: mediaType,
      }));

      return { id: Number(id), results };
    });

    res.json({ fromCache, ...data });
  } catch (err) {
    next(err);
  }
});

// ============================================================
// Health check endpoint
// ============================================================
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', redis: redisClient.isReady ? 'connected' : 'disconnected' });
});

// ============================================================
// 404 handler
// ============================================================
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// ============================================================
// Global error handler
// ============================================================
app.use((err, req, res, next) => {
  console.error('Server error:', err.message);

  if (err.response) {
    // TMDB returned an error
    const { status, data } = err.response;
    return res.status(502).json({
      error: 'Upstream TMDB error',
      status,
      message: data?.status_message || err.message,
    });
  }

  if (err.code === 'ECONNREFUSED' || err.code === 'ECONNRESET') {
    return res.status(503).json({ error: 'TMDB service unavailable' });
  }

  res.status(500).json({ error: 'Internal server error', message: err.message });
});

// ============================================================
// Start server (Local / Non-serverless)
// ============================================================
async function startServer() {
  await ensureRedisConnected();

  app.listen(PORT, () => {
    console.log(`ParrotBack proxy server running on http://localhost:${PORT}`);
  });
}

// ONLY start server if called directly via CLI (e.g. `node server.js`), never when imported by Vercel or tests
const isDirectRun =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]).toLowerCase() === fileURLToPath(import.meta.url).toLowerCase();

if (isDirectRun && !process.env.VERCEL) {
  startServer();
}

// Export named for tests, default for Vercel serverless
export { app, redisClient };
export default app;

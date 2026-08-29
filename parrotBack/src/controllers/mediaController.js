import { tmdb } from '../config/tmdb.js';
import { getOrSetCache } from '../utils/cache.js';
import { validateMediaType, VALID_TIME_WINDOWS } from '../utils/validation.js';

// API 1: Discover movies/tv shows
export const getDiscoverMedia = async (req, res, next) => {
  try {
    const { mediaType } = req.params;
    if (!validateMediaType(mediaType, res)) return;

    const { year, genre, rating, page, sort_by } = req.query;

    const params = {
      include_adult: false,
      include_video: false,
      page: page ? Number(page) : 1,
      sort_by: sort_by || 'popularity.desc',
    };

    if (year) params.year = year;
    if (genre) params.with_genres = genre;
    if (rating) params['vote_average.gte'] = Number(rating);

    if (mediaType === 'tv') {
      if (year) {
        delete params.year;
        params.first_air_date_year = year;
      }
      if (genre === '28' || genre === '12') {
        params.with_genres = '10759';
      } else if (genre === '878' || genre === '14') {
        params.with_genres = '10765';
      }
    }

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
};

// API 2: Trending movies/tv shows
export const getTrendingMedia = async (req, res, next) => {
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
};

// API: Latest movies / tv shows
export const getLatestMedia = async (req, res, next) => {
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
};

// API 3: Search movies and tv shows
export const searchMedia = async (req, res, next) => {
  try {
    const { q, page } = req.query;
    if (!q || !q.trim()) {
      return res.status(400).json({ error: 'Query parameter "q" is required' });
    }

    const cacheKey = `search:${q.trim().toLowerCase()}:${page || 1}`;

    const { data, fromCache } = await getOrSetCache(cacheKey, async () => {
      const pageNum = page ? Number(page) : 1;

      const [movieRes, tvRes] = await Promise.all([
        tmdb.get('/search/movie', { params: { query: q, page: pageNum } }),
        tmdb.get('/search/tv', { params: { query: q, page: pageNum } }),
      ]);

      const movies = movieRes.data.results || [];
      const tvShows = tvRes.data.results || [];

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
};

// API 4: Movie & TV Show Detail
export const getMediaDetail = async (req, res, next) => {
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
};

// API 5: Movie & TV Cast / Credits
export const getMediaCredits = async (req, res, next) => {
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
};

// API 6: Movie & TV Recommendations
export const getMediaRecommendations = async (req, res, next) => {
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
};
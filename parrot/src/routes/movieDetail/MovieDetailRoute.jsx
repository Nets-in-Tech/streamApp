import React, { useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import MoviePlayer from './components/MoviePlayer';
import MovieInfo from './components/MovieInfo';
import MovieTrailer from './components/MovieTrailer';
import MovieCast from './components/MovieCast';
import MovieRecommendations from './components/MovieRecommendations';
import Button from '../../components/ui/Button';
import { useMediaType } from '../../context/useMediaType';

const fetchMediaDetails = async (id, type) => {
  const res = await fetch(`/api/${type}/${id}`);
  if (!res.ok) throw new Error('Failed to load media details');
  return res.json();
};

const fetchMediaCredits = async (id, type) => {
  const res = await fetch(`/api/${type}/${id}/credits`);
  if (!res.ok) throw new Error('Failed to load media credits');
  return res.json();
};

const fetchMediaRecommendations = async (id, type) => {
  const res = await fetch(`/api/${type}/${id}/recommendations`);
  if (!res.ok) throw new Error('Failed to load recommendations');
  return res.json();
};

const MovieDetailRoute = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { activeType, setActiveType } = useMediaType();

  const isTv = location.pathname.startsWith('/tv/');
  const currentMediaType = isTv ? 'tv' : (activeType === 'tv' ? 'tv' : 'movie');

  // Keep activeType in sync
  useEffect(() => {
    if (isTv && activeType !== 'tv') {
      setActiveType('tv');
    }
  }, [isTv, activeType, setActiveType]);

  // Scroll to top whenever ID changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  const {
    data: movie,
    isLoading: isMovieLoading,
    isError: isMovieError,
  } = useQuery({
    queryKey: ['mediaDetail', currentMediaType, id],
    queryFn: () => fetchMediaDetails(id, currentMediaType),
    enabled: Boolean(id),
    staleTime: 1000 * 60 * 5,
  });

  const { data: credits } = useQuery({
    queryKey: ['mediaCredits', currentMediaType, id],
    queryFn: () => fetchMediaCredits(id, currentMediaType),
    enabled: Boolean(id),
    staleTime: 1000 * 60 * 5,
  });

  const { data: recommendations } = useQuery({
    queryKey: ['mediaRecommendations', currentMediaType, id],
    queryFn: () => fetchMediaRecommendations(id, currentMediaType),
    enabled: Boolean(id),
    staleTime: 1000 * 60 * 5,
  });

  if (isMovieLoading) {
    return (
      <div className="w-full max-w-7xl mx-auto px-4 py-12 flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-400 text-sm">
          Loading {currentMediaType === 'tv' ? 'TV show' : 'movie'} details and streaming player...
        </p>
      </div>
    );
  }

  if (isMovieError || !movie) {
    return (
      <div className="w-full max-w-7xl mx-auto px-4 py-16 text-center flex flex-col items-center gap-4">
        <div className="text-red-500 text-4xl">⚠️</div>
        <h2 className="text-2xl font-bold text-white">
          {currentMediaType === 'tv' ? 'TV Show' : 'Movie'} Not Found
        </h2>
        <p className="text-gray-400 text-sm max-w-md">
          Unable to fetch data for ID: {id}. The item may not exist or the service is temporarily unavailable.
        </p>
        <Button
          onClick={() => navigate(`/discover/${currentMediaType}/1`)}
          className="bg-red-600 hover:bg-red-700 text-white font-bold px-6 py-2 rounded-lg"
        >
          Back to Discover
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8 flex flex-col gap-10">
      {/* 1. Full Title + Streaming Video Player */}
      <MoviePlayer movieId={id} title={movie.title} mediaType={currentMediaType} />

      {/* 2. Year, Genres, and Expandable Overview */}
      <MovieInfo
        year={movie.year}
        genres={movie.genres}
        overview={movie.overview}
        runtime={movie.runtime}
        voteAverage={movie.vote_average}
        tagline={movie.tagline}
      />

      {/* 3. YouTube Trailer Embed */}
      {movie.trailer && <MovieTrailer trailer={movie.trailer} />}

      {/* 4. Cast & Stars with Horizontal Scroll */}
      {credits?.cast && <MovieCast cast={credits.cast} />}

      {/* 5. Recommendations with MovieCard & Horizontal Scroll */}
      {recommendations?.results && (
        <MovieRecommendations recommendations={recommendations.results} />
      )}
    </div>
  );
};

export default MovieDetailRoute;

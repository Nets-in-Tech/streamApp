import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import MovieCard from '../components/ui/MovieCard';

const GENRE_MAP = {
  28: 'Action',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Crime',
  99: 'Documentary',
  18: 'Drama',
  10751: 'Family',
  14: 'Fantasy',
  36: 'History',
  27: 'Horror',
  10402: 'Music',
  9648: 'Mystery',
  10749: 'Romance',
  878: 'Sci-Fi',
  53: 'Thriller',
};

const DiscoverRoute = () => {
  const { mediaType = 'movie', page = '1', genreId } = useParams();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMedia = async () => {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams();
        queryParams.set('page', page);
        if (genreId) {
          queryParams.set('genre', genreId);
        }

        const res = await fetch(`/api/discover/${mediaType}?${queryParams.toString()}`);
        const data = await res.json();
        setItems(data.results || []);
      } catch (error) {
        console.error('Error fetching discover data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMedia();
  }, [mediaType, page, genreId]);

  const genreName = genreId ? GENRE_MAP[Number(genreId)] : null;
  const sectionTitle = genreName
    ? `Discover ${genreName} Movies`
    : `Discover ${mediaType === 'tv' ? 'TV Shows' : 'Movies'}`;

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold capitalize text-white tracking-wide border-l-4 border-red-600 pl-3">
          {sectionTitle}
        </h2>
      </div>

      {loading ? (
        <div className="text-center py-20 text-gray-400">Loading catalog...</div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {items.map((item) => (
            <MovieCard
              key={item.id}
              id={item.id}
              title={item.title || item.name}
              posterUrl={
                item.poster_path
                  ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
                  : 'https://via.placeholder.com/500x750?text=No+Image'
              }
              rating={item.vote_average}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default DiscoverRoute;
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import MovieCard from '../components/ui/MovieCard';

const DiscoverRoute = () => {
  const { mediaType = 'movie', page = '1' } = useParams();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMedia = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/discover/${mediaType}?page=${page}`);
        const data = await res.json();
        setItems(data.results || []);
      } catch (error) {
        console.error('Error fetching discover data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMedia();
  }, [mediaType, page]);

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold capitalize text-white tracking-wide border-l-4 border-red-600 pl-3">
          Discover {mediaType === 'tv' ? 'TV Shows' : 'Movies'}
        </h2>
      </div>

      {loading ? (
        <div className="text-center py-20 text-gray-400">Loading catalog...</div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {items.map((item) => (
            <MovieCard
              key={item.id}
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
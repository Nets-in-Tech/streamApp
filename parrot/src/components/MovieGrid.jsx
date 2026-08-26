import React from 'react';
import MovieCard from './ui/MovieCard';
import Pagination from './Pagination';

const MovieGrid = ({
  movies = [],
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  mediaType,
}) => {
  return (
    <div className="w-full">
      {movies.length === 0 ? (
        <div className="text-center py-16 text-gray-400 bg-gray-900/30 rounded-xl border border-gray-800">
          <p className="text-lg font-medium">No movies found</p>
          <p className="text-sm text-gray-500 mt-1">Try adjusting your filters or search query.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {movies.map((item) => (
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
              mediaType={item.media_type || mediaType}
            />
          ))}
        </div>
      )}

      {/* Pagination at the end of the movie grid */}
      {totalPages > 1 && onPageChange && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={onPageChange}
        />
      )}
    </div>
  );
};

export default MovieGrid;

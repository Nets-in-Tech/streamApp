import React, { useRef } from 'react';
import MovieCard from '../../../components/ui/MovieCard';
import ScrollArrow from '../../../components/ui/ScrollArrow';

const MovieRecommendations = ({ recommendations = [] }) => {
  const scrollContainerRef = useRef(null);

  if (!recommendations || recommendations.length === 0) {
    return null;
  }

  const handleScroll = (direction) => {
    if (scrollContainerRef.current) {
      const scrollAmount = direction === 'left' ? -500 : 500;
      scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <div className="w-full flex flex-col gap-3 relative">
      <div className="flex items-center gap-2">
        <span className="w-1 h-5 bg-red-600 rounded-full" />
        <h2 className="text-xl md:text-2xl font-bold text-white tracking-wide">
          Recommended Movies
        </h2>
      </div>

      <div className="relative group">
        {/* Horizontal scrolling list using MovieCard */}
        <div
          ref={scrollContainerRef}
          className="flex items-stretch gap-4 overflow-x-auto scrollbar-none py-2 px-1 scroll-smooth"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {recommendations.map((item) => (
            <div key={item.id} className="flex-shrink-0 w-36 sm:w-44 md:w-48">
              <MovieCard
                id={item.id}
                title={item.title}
                posterUrl={
                  item.poster_path
                    ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
                    : 'https://via.placeholder.com/500x750?text=No+Image'
                }
                rating={item.vote_average}
              />
            </div>
          ))}
        </div>

        {/* Scroll Arrows */}
        {recommendations.length > 4 && (
          <>
            <ScrollArrow
              direction="left"
              onClick={() => handleScroll('left')}
              className="!left-1 bg-black/70 hover:bg-black"
            />
            <ScrollArrow
              direction="right"
              onClick={() => handleScroll('right')}
              className="!right-1 bg-black/70 hover:bg-black"
            />
          </>
        )}
      </div>
    </div>
  );
};

export default MovieRecommendations;

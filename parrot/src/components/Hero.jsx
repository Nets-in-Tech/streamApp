import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import ScrollArrow from './ui/ScrollArrow';

const fetchTrending = async (mediaType) => {

  const res = await fetch(`/api/trending/${mediaType}`);
  if (!res.ok) {
    throw new Error('Failed to fetch trending content');
  }
  const data = await res.json();
  return (data.results || []).slice(0, 6);
};

const Hero = () => {
  const { mediaTypefirst } = useParams();
  const [currentIndex, setCurrentIndex] = useState(0);
  const navigate = useNavigate();
  const mediaType = mediaTypefirst || 'movie';

  const { data: items = [], isLoading, isError } = useQuery({
    queryKey: ['trending', mediaType],
    queryFn: () => fetchTrending(mediaType),
    staleTime: 1000 * 60 * 5, // Cache data for 5 minutes
  });

  const handlePrev = (e) => {
    e?.stopPropagation();
    setCurrentIndex((prev) => (prev === 0 ? items.length - 1 : prev - 1));
  };

  const handleNext = (e) => {
    e?.stopPropagation();
    setCurrentIndex((prev) => (prev === items.length - 1 ? 0 : prev + 1));
  };

  if (isLoading) {
    return (
      <div className="w-full h-[65vh] bg-gray-950 flex items-center justify-center text-gray-500">
        Loading Carousel...
      </div>
    );
  }

  if (isError || !items.length) {
    return (
      <div className="w-full h-[65vh] bg-gray-950 flex items-center justify-center text-gray-500">
        Unable to load trending items.
      </div>
    );
  }

  // Calculate indices to render ONLY current, previous (left), and next (right)
  const prevIndex = currentIndex === 0 ? items.length - 1 : currentIndex - 1;
  const nextIndex = currentIndex === items.length - 1 ? 0 : currentIndex + 1;

  const visibleIndices = Array.from(new Set([prevIndex, currentIndex, nextIndex]));

  return (
    <div className="relative w-full h-[65vh] overflow-hidden bg-black select-none">
      {items.map((item, index) => {
        // Render only left, current, and right slides
        if (!visibleIndices.includes(index)) return null;

        const isCurrent = index === currentIndex;
        const title = item.title || item.name;
        const backdropUrl = item.backdrop_path
          ? `https://image.tmdb.org/t/p/original${item.backdrop_path}`
          : `https://image.tmdb.org/t/p/original${item.poster_path}`;

        return (
          <div
            key={item.id}
            onClick={() => navigate(`/${mediaType}/${item.id}`)}
            className={`absolute inset-0 transition-opacity duration-500 ease-in-out cursor-pointer group ${isCurrent ? 'opacity-100 z-10 pointer-events-auto' : 'opacity-0 z-0 pointer-events-none'
              }`}
          >
            <img
              src={backdropUrl}
              alt={title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            />

            {/* Gradient Overlays for Arrow & Text Readability */}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent opacity-95" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/20 to-black/80" />

            <div className="absolute bottom-10 left-10 right-10 z-10 flex flex-col items-start gap-4">
              {item.vote_average ? (
                <span className="bg-red-600/90 text-white text-xs font-bold px-2.5 py-1 rounded-md tracking-wider uppercase backdrop-blur-sm">
                  Trending ★ {Number(item.vote_average).toFixed(1)}
                </span>
              ) : null}

              <h1 className="text-white text-3xl md:text-5xl font-black drop-shadow-2xl max-w-3xl leading-tight hover:text-red-500 transition-colors">
                {title}
              </h1>

              {item.overview && (
                <p className="text-gray-300 text-xs md:text-sm line-clamp-2 max-w-xl drop-shadow">
                  {item.overview}
                </p>
              )}

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/${mediaType}/${item.id}`);
                }}
                className="mt-2 flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold px-6 py-2.5 rounded-full shadow-lg shadow-red-900/30 transition-all hover:scale-105 active:scale-95"
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
                Watch Now
              </button>
            </div>
          </div>
        );
      })}

      <ScrollArrow direction="left" onClick={handlePrev} />
      <ScrollArrow direction="right" onClick={handleNext} />
    </div>
  );
};

export default Hero;
import React, { useRef } from 'react';
import ScrollArrow from '../../../components/ui/ScrollArrow';

const MovieCast = ({ cast = [] }) => {
  const scrollContainerRef = useRef(null);

  if (!cast || cast.length === 0) {
    return null;
  }

  const handleScroll = (direction) => {
    if (scrollContainerRef.current) {
      const scrollAmount = direction === 'left' ? -350 : 350;
      scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <div className="w-full flex flex-col gap-3 relative">
      <div className="flex items-center gap-2">
        <span className="w-1 h-5 bg-red-600 rounded-full" />
        <h2 className="text-xl md:text-2xl font-bold text-white tracking-wide">
          Cast & Stars
        </h2>
      </div>

      <div className="relative group">
        {/* Horizontal scrolling compact cast cards */}
        <div
          ref={scrollContainerRef}
          className="flex items-stretch gap-3 overflow-x-auto scrollbar-none py-2 px-1 scroll-smooth"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {cast.map((actor) => {
            const photoUrl = actor.profile_path
              ? actor.profile_path.startsWith('http')
                ? actor.profile_path
                : `https://image.tmdb.org/t/p/w185${actor.profile_path}`
              : null;

            return (
              <div
                key={actor.id}
                className="flex-shrink-0 w-20 sm:w-24 bg-gray-950/80 rounded-xl p-2 border border-gray-800/80 flex flex-col items-center text-center gap-1.5 shadow-sm hover:border-gray-700 transition-colors group/actor"
              >
                {/* Circular Profile Avatar */}
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden bg-gray-900 ring-2 ring-gray-800 group-hover/actor:ring-red-500/50 transition-all flex items-center justify-center flex-shrink-0">
                  {photoUrl ? (
                    <img
                      src={photoUrl}
                      alt={actor.name}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-xl text-gray-600">👤</span>
                  )}
                </div>

                <div className="w-full flex flex-col items-center">
                  <span
                    className="text-white text-[11px] font-semibold truncate w-full"
                    title={actor.name}
                  >
                    {actor.name}
                  </span>
                  <span
                    className="text-gray-400 text-[10px] truncate w-full"
                    title={actor.character}
                  >
                    {actor.character || 'Cast'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Scroll Arrows */}
        {cast.length > 4 && (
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

export default MovieCast;

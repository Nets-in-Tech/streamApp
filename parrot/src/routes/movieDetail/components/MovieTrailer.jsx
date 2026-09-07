import React from 'react';

const MovieTrailer = ({ trailer }) => {
  const videoKey = typeof trailer === 'string' ? trailer : trailer?.key;

  if (!videoKey) {
    return null;
  }

  return (
    <div className="w-full flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <span className="w-1 h-5 bg-red-600 rounded-full" />
        <h2 className="text-xl md:text-2xl font-bold text-white tracking-wide">
          Official Trailer
        </h2>
      </div>

      <div className="relative w-[70%] mx-auto aspect-video rounded-xl overflow-hidden bg-black border border-gray-800 shadow-xl">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoKey}?rel=0`}
          title={trailer?.name || 'Movie Trailer'}
          className="absolute inset-0 w-full h-full border-0"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        />
      </div>
    </div>
  );
};

export default MovieTrailer;

import React, { useState } from 'react';
import Button from '../../../components/ui/Button';

const MovieInfo = ({
  year,
  genres = [],
  overview = '',
  runtime,
  voteAverage,
  tagline,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const formatRuntime = (mins) => {
    if (!mins) return null;
    const hours = Math.floor(mins / 60);
    const remainingMins = mins % 60;
    return hours > 0 ? `${hours}h ${remainingMins}m` : `${mins}m`;
  };

  const isLongOverview = overview && overview.length > 220;
  const displayedOverview =
    isLongOverview && !isExpanded
      ? `${overview.slice(0, 220)}...`
      : overview;

  return (
    <div className="bg-gray-950/80 rounded-xl p-5 md:p-6 border border-gray-800/80 flex flex-col gap-4 shadow-xl">
      {/* Top Metadata row: Year, Runtime, Rating */}
      <div className="flex flex-wrap items-center gap-3">
        {year && (
          <span className="bg-gray-800 text-gray-200 text-xs font-semibold px-3 py-1 rounded-full border border-gray-700">
            {year}
          </span>
        )}

        {runtime ? (
          <span className="text-gray-400 text-xs font-medium">
            ⏱ {formatRuntime(runtime)}
          </span>
        ) : null}

        {voteAverage !== undefined && voteAverage !== null && voteAverage > 0 && (
          <span className="bg-amber-500/10 text-amber-400 border border-amber-500/30 text-xs font-bold px-2.5 py-1 rounded-md flex items-center gap-1">
            ★ {Number(voteAverage).toFixed(1)}
          </span>
        )}
      </div>

      {/* Genres */}
      {genres.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {genres.map((genre) => (
            <span
              key={genre.id || genre.name}
              className="bg-red-950/40 text-red-400 border border-red-800/40 text-xs font-medium px-2.5 py-0.5 rounded-md"
            >
              {genre.name}
            </span>
          ))}
        </div>
      )}

      {/* Tagline */}
      {tagline && (
        <p className="text-gray-400 text-sm italic font-light border-l-2 border-red-600 pl-3">
          "{tagline}"
        </p>
      )}

      {/* Overview / Description with Show More */}
      {overview && (
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider">Overview</h3>
          <p className="text-gray-300 text-sm md:text-base leading-relaxed">
            {displayedOverview}
          </p>

          {isLongOverview && (
            <div className="pt-1">
              <Button
                onClick={() => setIsExpanded((prev) => !prev)}
                className="text-red-500 hover:text-red-400 text-xs font-semibold underline underline-offset-4 !p-0"
              >
                {isExpanded ? 'Show Less ▲' : 'Show More ▼'}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MovieInfo;

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useMediaType } from '../../context/useMediaType';

const MovieCard = ({ id, title, posterUrl, rating, onClick, mediaType }) => {
  const navigate = useNavigate();
  const { activeType } = useMediaType();

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else if (id) {
      const type = mediaType || activeType || 'movie';
      navigate(`/${type}/${id}`);
    }
  };

  return (
    <div
      onClick={handleClick}
      className="relative rounded-lg overflow-hidden bg-gray-900 shadow-md group cursor-pointer border border-gray-800 hover:border-red-600/50 transition-all duration-300 hover:shadow-xl hover:shadow-red-950/20"
    >
      <div className="relative aspect-[2/3] w-full bg-gray-950">
        <img
          src={posterUrl}
          alt={title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {rating !== undefined && (
          <div className="absolute top-2 right-2 bg-black/75 backdrop-blur-md text-amber-400 font-bold text-xs px-2 py-1 rounded-md border border-amber-500/30">
            ★ {Number(rating).toFixed(1)}
          </div>
        )}
      </div>
      <div className="p-3 bg-gray-900">
        <h3 className="text-white font-semibold text-sm truncate group-hover:text-red-400 transition-colors">
          {title}
        </h3>
      </div>
    </div>
  );
};

export default MovieCard;
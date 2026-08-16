import React from 'react';

const ScrollArrow = ({ direction = 'left', onClick, className = '' }) => {
  const isLeft = direction === 'left';

  return (
    <button
      onClick={onClick}
      aria-label={isLeft ? 'Scroll Left' : 'Scroll Right'}
      className={`absolute top-1/2 -translate-y-1/2 z-20 bg-black/50 hover:bg-black/80 text-white p-3 rounded-full transition-all duration-200 focus:outline-none border border-white/20 backdrop-blur-sm ${
        isLeft ? 'left-4' : 'right-4'
      } ${className}`}
    >
      <svg
        className="w-6 h-6 fill-current"
        viewBox="0 0 24 24"
      >
        {isLeft ? (
          <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
        ) : (
          <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" />
        )}
      </svg>
    </button>
  );
};

export default ScrollArrow;
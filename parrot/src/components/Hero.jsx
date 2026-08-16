import React, { useState, useEffect } from 'react';
import ScrollArrow from './ui/ScrollArrow';

const Hero = ({ activeType = 'movie', apiKey = '' }) => {
  const [items, setItems] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const fetchTrending = async () => {
      try {
        const endpoint = `https://api.themoviedb.org/3/trending/${activeType}/week?api_key=${apiKey}`;
        const res = await fetch(endpoint);
        const data = await res.json();
        if (data.results) {
          setItems(data.results.slice(0, 6));
          setCurrentIndex(0);
        }
      } catch (err) {
        console.error('Failed to fetch hero media:', err);
      }
    };

    if (apiKey) {
      fetchTrending();
    }
  }, [activeType, apiKey]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? items.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === items.length - 1 ? 0 : prev + 1));
  };

  if (!items.length) {
    return (
      <div className="w-full h-[60vh] bg-gray-950 flex items-center justify-center text-gray-500">
        Loading Carousel...
      </div>
    );
  }

  const currentItem = items[currentIndex];
  const title = currentItem.title || currentItem.name;
  const backdropUrl = currentItem.backdrop_path
    ? `https://image.tmdb.org/t/p/original${currentItem.backdrop_path}`
    : `https://image.tmdb.org/t/p/original${currentItem.poster_path}`;

  return (
    <div className="relative w-full h-[65vh] overflow-hidden bg-black select-none">
      <img
        src={backdropUrl}
        alt={title}
        className="w-full h-full object-cover transition-all duration-500"
      />

      {/* Shadows for arrow and text readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-90" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-black/60" />

      <ScrollArrow direction="left" onClick={handlePrev} />
      <ScrollArrow direction="right" onClick={handleNext} />

      <div className="absolute bottom-10 left-10 right-10 z-10">
        <h1 className="text-white text-3xl md:text-5xl font-extrabold drop-shadow-lg max-w-2xl">
          {title}
        </h1>
      </div>
    </div>
  );
};

export default Hero;
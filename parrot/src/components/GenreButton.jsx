import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from './ui/Button';
import { GENRES } from '../constants/genres';
import { useMediaType } from '../context/useMediaType';

const GenreButton = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const dropdownRef = useRef(null);
  const { activeType } = useMediaType();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectGenre = (id) => {
    setIsOpen(false);
    navigate(`/genre/${activeType}/${id}/1`);
  };

  return (
    <div className="relative inline-block" ref={dropdownRef}>
      <Button
        onClick={() => setIsOpen((prev) => !prev)}
        className="opacity-70 text-xs flex items-center gap-1 hover:opacity-100 transition-opacity"
      >
        <span>Genres</span>
        <span className="text-[10px]">▼</span>
      </Button>

      {isOpen && (
        <div className="absolute left-0 mt-2 w-40 bg-gray-900 border border-gray-800 rounded-md shadow-xl py-1 z-50 max-h-60 overflow-y-auto">
          {GENRES.map((genre) => (
            <div
              key={genre.id}
              onClick={() => handleSelectGenre(genre.id)}
              className="px-3 py-1.5 text-xs text-gray-300 hover:bg-gray-800 hover:text-white cursor-pointer transition-colors"
            >
              {genre.name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default GenreButton;
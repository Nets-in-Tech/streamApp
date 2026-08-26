import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import ContainerDiv from './ui/ContainerDiv';
import Button from './ui/Button';
import Search from './Search';
import GenreButton from './GenreButton';

const Nav = ({ activeType = 'movie', onTypeChange }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleFilterClick = () => {
    navigate(`/filter/${activeType}`);
  };

  const handleLatestClick = () => {
    navigate(`/latest/${activeType}/1`);
  };

  return (
    <ContainerDiv variant="nav" className="px-6 flex items-center justify-between border-b border-gray-800">
      <div className="flex items-center gap-6 md:gap-8">
        <Link to="/" className="text-red-600 font-black text-2xl tracking-wider cursor-pointer select-none hover:opacity-90 transition-opacity">
          parrotStream
        </Link>

        {/* Search component vertically aligned inside the navbar */}
        <div className="flex items-center">
          <Search />
        </div>

        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-4">
            <Button
              onClick={() => onTypeChange && onTypeChange('movie')}
              className={activeType === 'movie' ? 'font-bold underline underline-offset-4' : 'opacity-80'}
            >
              Movies
            </Button>
            <Button
              onClick={() => onTypeChange && onTypeChange('tv')}
              className={activeType === 'tv' ? 'font-bold underline underline-offset-4' : 'opacity-80'}
            >
              TV Shows
            </Button>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <Button
              onClick={handleLatestClick}
              className={`text-xs transition-colors ${
                location.pathname.startsWith('/latest')
                  ? 'font-bold text-red-500 underline underline-offset-4'
                  : 'opacity-70 hover:opacity-100'
              }`}
            >
              Latest
            </Button>
            {/* Replaced Categories with GenreButton */}
            <GenreButton />
            <Button
              onClick={handleFilterClick}
              className={`text-xs transition-colors ${
                location.pathname.startsWith('/filter')
                  ? 'font-bold text-red-500 underline underline-offset-4'
                  : 'opacity-70 hover:opacity-100'
              }`}
            >
              Filter
            </Button>
          </div>
        </div>
      </div>
    </ContainerDiv>
  );
};

export default Nav;
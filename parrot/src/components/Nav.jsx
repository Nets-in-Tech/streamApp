import React from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import ContainerDiv from './ui/ContainerDiv';
import Button from './ui/Button';
import Search from './Search';
import GenreButton from './GenreButton';

const Nav = () => {
  const location = useLocation();
  const { mediaType } = useParams();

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
            <Link to="/discover/movie/1">
            <Button
              
              className={mediaType === 'movie' ? 'font-bold underline underline-offset-4' : 'opacity-80'}
            >
              Movies
            </Button>
            </Link>
            <Link to="/discover/tv/1">
            <Button
              
              className={mediaType === 'tv' ? 'font-bold underline underline-offset-4' : 'opacity-80'}
            >
              TV Shows
            </Button>
            </Link>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <Link to={`/latest/${mediaType}/1`}>
            <Button
              className={`text-xs transition-colors ${
                location.pathname.startsWith('/latest')
                  ? 'font-bold text-red-500 underline underline-offset-4'
                  : 'opacity-70 hover:opacity-100'
              }`}
            >
              Latest
            </Button>
            </Link>
            {/* Replaced Categories with GenreButton */}
            <GenreButton />
            <Link to={`/filter/${mediaType}`}>
            <Button
              className={`text-xs transition-colors ${
                location.pathname.startsWith('/filter')
                  ? 'font-bold text-red-500 underline underline-offset-4'
                  : 'opacity-70 hover:opacity-100'
              }`}
            >
              Filter
            </Button>
            </Link>
          </div>
        </div>
      </div>
    </ContainerDiv>
  );
};

export default Nav;
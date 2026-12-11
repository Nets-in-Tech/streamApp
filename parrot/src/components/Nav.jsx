import React from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import ContainerDiv from './ui/ContainerDiv';
import Button from './ui/Button';
import Search from './Search';
import GenreButton from './GenreButton';

const Nav = () => {
  const location = useLocation();
  const { mediaTypefirst } = useParams();
  const mediaType = mediaTypefirst || 'movie';

  return (
    <ContainerDiv
      variant="nav"
      className="px-4 sm:px-6 py-2.5 sm:py-0 flex items-center justify-between border-b border-gray-800"
    >
      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-4 md:gap-8 w-full sm:w-auto">
        {/* Row 1 on mobile / left side on sm+: Smaller Logo + responsive Search bar */}
        <div className="flex items-center justify-between sm:justify-start gap-3 sm:gap-4 md:gap-8 w-full sm:w-auto sm:flex-1 sm:min-w-0">
          <Link
            to="/"
            className="text-lg sm:text-2xl text-red-600 font-black tracking-wider cursor-pointer select-none hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
          >
            parrotStream
          </Link>

          {/* Search component: flexible on sm+ up to max-w-80, smaller on mobile */}
          <div className="flex items-center flex-1 min-w-0 sm:max-w-80 justify-end sm:justify-start">
            <Search className="w-full sm:w-80 max-w-80" />
          </div>
        </div>

        {/* Row 2 on mobile / right side on sm+: Collection of buttons (which is itself 2 rows) */}
        <div className="flex flex-col gap-1 w-full sm:w-auto shrink-0 items-center">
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
                className={`text-xs transition-colors ${location.pathname.startsWith('/latest')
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
                className={`text-xs transition-colors ${location.pathname.startsWith('/filter')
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
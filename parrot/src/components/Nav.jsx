import React from 'react';
import ContainerDiv from './ui/ContainerDiv';
import Button from './ui/Button';

const Nav = ({ activeType = 'movie', onTypeChange }) => {
  return (
    <ContainerDiv variant="nav" className="px-6 flex items-center justify-between border-b border-gray-800">
      <div className="flex items-center gap-8">
        <span className="text-red-600 font-black text-2xl tracking-wider cursor-pointer">
          parrotStream
        </span>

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
            <Button className="opacity-70 text-xs">Latest</Button>
            <Button className="opacity-70 text-xs">Categories</Button>
            <Button className="opacity-70 text-xs">Filter</Button>
          </div>
        </div>
      </div>
    </ContainerDiv>
  );
};

export default Nav;
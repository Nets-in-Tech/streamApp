import React from 'react';
import { Outlet, useParams, useNavigate } from 'react-router-dom';
import Hero from './Hero';
import Pagination from './Pagination';

export default function HeroLayout() {
  const { mediaType = 'movie', page = '1', genreId } = useParams();
  const navigate = useNavigate();

  const currentPage = parseInt(page, 10) || 1;
  const totalPages = 500;

  const handlePageChange = (newPage) => {
    if (genreId) {
      navigate(`/genre/${genreId}/${newPage}`);
    } else {
      navigate(`/discover/${mediaType}/${newPage}`);
    }
  };

  return (
    <div className="w-full flex flex-col min-h-screen">
      {/* Hero stays mounted at the top level of this layout */}
      <Hero activeType={mediaType} />

      {/* Main content outlet */}
      <main className="w-full max-w-7xl mx-auto px-4 py-8 flex-1">
        <Outlet />
      </main>

      {/* Pagination at the bottom for discover/catalog pages */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
      />
    </div>
  );
}
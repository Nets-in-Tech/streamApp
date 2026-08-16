import React from 'react';
import { Outlet, useParams, useNavigate } from 'react-router-dom';
import Nav from './Nav';
import Hero from './Hero';
import Footer from './Footer';
import Pagination from './Pagination';

const Layout = ({ apiKey = '' }) => {
  const { mediaType = 'movie', page = '1' } = useParams();
  const navigate = useNavigate();

  const currentPage = parseInt(page, 10) || 1;
  // Dynamic page limit passed via Outlet context or state
  const totalPages = 500; 

  const handleTypeChange = (type) => {
    navigate(`/discover/${type}/1`);
  };

  const handlePageChange = (newPage) => {
    navigate(`/discover/${mediaType}/${newPage}`);
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col justify-between">
      <div>
        <Nav activeType={mediaType} onTypeChange={handleTypeChange} />
        <Hero activeType={mediaType} apiKey={apiKey} />

        <main className="w-full max-w-7xl mx-auto px-4 py-8">
          {/* Outlet renders the active nested route (DiscoverRoute) */}
          <Outlet />
        </main>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
        />
      </div>

      <Footer />
    </div>
  );
};

export default Layout;
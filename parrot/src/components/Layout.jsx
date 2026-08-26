import React from 'react';
import { Outlet, useParams, useNavigate } from 'react-router-dom';
import Nav from './Nav';
import Footer from './Footer';

const Layout = () => {
  const { mediaType = 'movie' } = useParams();
  const navigate = useNavigate();

  const handleTypeChange = (type) => {
    navigate(`/discover/${type}/1`);
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col justify-between">
      <Nav activeType={mediaType} onTypeChange={handleTypeChange} />
      <main className="flex-1 w-full">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default Layout;
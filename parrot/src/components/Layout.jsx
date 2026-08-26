import React from 'react';
import { Outlet, useParams, useNavigate } from 'react-router-dom';
import Nav from './Nav';
import Footer from './Footer';
import { useMediaType } from '../context/useMediaType';

const Layout = () => {
  const { mediaType: paramType } = useParams();
  const { activeType, setActiveType } = useMediaType();
  const navigate = useNavigate();

  const currentType = paramType || activeType || 'movie';

  const handleTypeChange = (type) => {
    setActiveType(type);
    navigate(`/discover/${type}/1`);
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col justify-between">
      <Nav activeType={currentType} onTypeChange={handleTypeChange} />
      <main className="flex-1 w-full">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default Layout;
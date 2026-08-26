import React from 'react';
import { Outlet, useParams } from 'react-router-dom';
import Hero from './Hero';
import { useMediaType } from '../context/useMediaType';

export default function HeroLayout() {
  const { mediaType: paramType } = useParams();
  const { activeType } = useMediaType();

  const currentType = paramType || activeType || 'movie';

  return (
    <div className="w-full flex flex-col min-h-screen">
      {/* Hero stays mounted at the top level of this layout */}
      <Hero activeType={currentType} />

      {/* Main content outlet */}
      <main className="w-full max-w-7xl mx-auto px-4 py-8 flex-1">
        <Outlet />
      </main>
    </div>
  );
}
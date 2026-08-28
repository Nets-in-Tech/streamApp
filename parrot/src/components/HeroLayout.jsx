import React from 'react';
import { Outlet } from 'react-router-dom';
import Hero from './Hero';

export default function HeroLayout() {
  

  return (
    <div className="w-full flex flex-col min-h-screen">
      {/* Hero stays mounted at the top level of this layout */}
      <Hero/>

      {/* Main content outlet */}
      <main className="w-full max-w-7xl mx-auto px-4 py-8 flex-1">
        <Outlet />
      </main>
    </div>
  );
}
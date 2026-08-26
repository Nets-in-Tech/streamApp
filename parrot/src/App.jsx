import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import HeroLayout from './components/HeroLayout';
import DiscoverRoute from './routes/DiscoverRoute';
import MovieDetailRoute from './routes/movieDetail/MovieDetailRoute';
import FilterRoute from './routes/filter/FilterRoute';

function App() {
  return (
    <Router>
      <Routes>
        {/* Parent Layout wrapper route - permanent for all pages */}
        <Route path="/" element={<Layout />}>
          {/* Default redirect to movie discover */}
          <Route index element={<Navigate to="/discover/movie/1" replace />} />

          {/* Routes wrapped with HeroLayout (Hero + Outlet) */}
          <Route element={<HeroLayout />}>
            <Route path="discover/:mediaType/:page" element={<DiscoverRoute />} />
            <Route path="genre/:genreId" element={<DiscoverRoute />} />
            <Route path="genre/:genreId/:page" element={<DiscoverRoute />} />
          </Route>

          {/* Filter Route (under Layout, but not within HeroLayout, with dynamic URL) */}
          <Route path="filter" element={<FilterRoute />} />
          <Route path="filter/:mediaType" element={<FilterRoute />} />

          {/* Movie Detail & Streaming Route (dynamic route with :id path param, no HeroLayout) */}
          <Route path="movie/:id" element={<MovieDetailRoute />} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/discover/movie/1" replace />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import HeroLayout from './components/HeroLayout';
import DiscoverRoute from './routes/DiscoverRoute';
import MovieDetailRoute from './routes/movieDetail/MovieDetailRoute';
import FilterRoute from './routes/filter/FilterRoute';
import LatestRoute from './routes/LatestRoute';
import { MediaTypeProvider } from './context/MediaTypeContext';

function App() {
  return (
    <Router>
      <MediaTypeProvider>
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
              <Route path="genre/:mediaType/:genreId" element={<DiscoverRoute />} />
              <Route path="genre/:mediaType/:genreId/:page" element={<DiscoverRoute />} />
              <Route path="latest/:mediaType/:page" element={<LatestRoute />} />
              <Route path="latest/:mediaType" element={<LatestRoute />} />
              <Route path="latest" element={<LatestRoute />} />
            </Route>

            {/* Filter Route (under Layout, but not within HeroLayout, with dynamic URL) */}
            <Route path="filter" element={<FilterRoute />} />
            <Route path="filter/:mediaType" element={<FilterRoute />} />

            {/* Detail & Streaming Route (movie or tv) */}
            <Route path="movie/:id" element={<MovieDetailRoute />} />
            <Route path="tv/:id" element={<MovieDetailRoute />} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/discover/movie/1" replace />} />
          </Route>
        </Routes>
      </MediaTypeProvider>
    </Router>
  );
}

export default App;
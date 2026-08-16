import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import DiscoverRoute from './routes/DiscoverRoute';

function App() {
  return (
    <Router>
      <Routes>
        {/* Parent Layout wrapper route */}
        <Route path="/" element={<Layout />}>
          {/* Default redirect to movie discover */}
          <Route index element={<Navigate to="/discover/movie/1" replace />} />
          
          {/* Dynamic page route rendered inside Layout's <Outlet /> */}
          <Route path="discover/:mediaType/:page" element={<DiscoverRoute />} />
          
          {/* Fallback */}
          <Route path="*" element={<Navigate to="/discover/movie/1" replace />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
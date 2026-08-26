import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { MediaTypeContext } from './mediaTypeContextDefinition';

export const MediaTypeProvider = ({ children }) => {
  const [activeType, setActiveType] = useState('movie');
  const location = useLocation();

  // Keep activeType in sync when navigating to routes that explicitly define the mediaType
  useEffect(() => {
    const path = location.pathname;
    if (path.includes('/tv/') || path.endsWith('/tv') || path.startsWith('/tv/')) {
      setActiveType('tv');
    } else if (path.includes('/movie/') || path.endsWith('/movie') || path.startsWith('/movie/')) {
      setActiveType('movie');
    }
  }, [location.pathname]);

  return (
    <MediaTypeContext.Provider value={{ activeType, setActiveType }}>
      {children}
    </MediaTypeContext.Provider>
  );
};

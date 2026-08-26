import { createContext } from 'react';

export const MediaTypeContext = createContext({
  activeType: 'movie',
  setActiveType: () => {},
});

import { useContext } from 'react';
import { MediaTypeContext } from './mediaTypeContextDefinition';

export const useMediaType = () => useContext(MediaTypeContext);

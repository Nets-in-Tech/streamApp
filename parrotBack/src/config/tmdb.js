import axios from 'axios';
import { TMDB_BASE_URL, TMDB_API_KEY } from './env.js';

export const tmdb = axios.create({
  baseURL: TMDB_BASE_URL,
  params: { api_key: TMDB_API_KEY, language: 'en-US' },
});
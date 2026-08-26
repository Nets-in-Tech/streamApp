import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, useLocation, useParams } from 'react-router-dom';
import { GENRE_MAP } from '../../../constants/genres';
import { useMediaType } from '../../../context/useMediaType';

const SORT_OPTIONS = [
  { value: 'popularity.desc', label: 'Popularity (High to Low)' },
  { value: 'primary_release_date.desc', label: 'Newest First' },
  { value: 'primary_release_date.asc', label: 'Oldest First' },
  { value: 'vote_average.desc', label: 'Top Rated' },
];

const RATING_OPTIONS = [
  { value: '', label: 'All Ratings' },
  { value: '9', label: '9+ Masterpiece' },
  { value: '8', label: '8+ Excellent' },
  { value: '7', label: '7+ Good' },
  { value: '6', label: '6+ Decent' },
  { value: '5', label: '5+ Average' },
];

// Generate years from current year down to 1970
const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: currentYear - 1970 + 1 }, (_, i) => currentYear - i);

const FilterForm = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { mediaType: paramMediaType } = useParams();
  const { activeType } = useMediaType();

  const currentMediaType = paramMediaType || activeType || 'movie';

  const [genre, setGenre] = useState('');
  const [year, setYear] = useState('');
  const [rating, setRating] = useState('');
  const [sortBy, setSortBy] = useState('popularity.desc');

  // Sync state with URL search parameters on load/change
  useEffect(() => {
    setGenre(searchParams.get('genre') || '');
    setYear(searchParams.get('year') || '');
    setRating(searchParams.get('rating') || '');
    setSortBy(searchParams.get('sort_by') || 'popularity.desc');
  }, [searchParams]);

  const handleSubmit = (e) => {
    e.preventDefault();

    const params = new URLSearchParams();

    if (genre) params.set('genre', genre);
    if (year) params.set('year', year);
    if (rating) params.set('rating', rating);
    if (sortBy && sortBy !== 'popularity.desc') {
      params.set('sort_by', sortBy);
    }
    // Reset to page 1 on new filter submission
    params.set('page', '1');

    setSearchParams(params);
  };

  const handleReset = () => {
    setGenre('');
    setYear('');
    setRating('');
    setSortBy('popularity.desc');
    navigate(location.pathname);
  };

  const hasActiveFilters = Boolean(
    searchParams.get('genre') ||
    searchParams.get('year') ||
    searchParams.get('rating') ||
    searchParams.get('sort_by')
  );

  return (
    <div className="w-full bg-gradient-to-b from-gray-900/90 to-gray-950/90 border border-gray-800/80 backdrop-blur-md rounded-2xl p-6 md:p-8 shadow-2xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2">
            <span className="text-red-500">⚡</span> Filter {currentMediaType === 'tv' ? 'TV Shows' : 'Movies'}
          </h2>
          <p className="text-xs md:text-sm text-gray-400 mt-1">
            Customize genre, year, rating, and sort order to find exactly what to watch.
          </p>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleReset}
            className="text-xs text-red-400 hover:text-red-300 underline underline-offset-2 transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 1. Select Genre */}
          <div className="flex flex-col gap-2">
            <label htmlFor="selectGenre" className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Genre
            </label>
            <select
              id="selectGenre"
              name="selectgenre"
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              className="bg-gray-800/90 hover:bg-gray-800 text-white text-sm rounded-xl px-4 py-2.5 border border-gray-700 focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 transition-colors cursor-pointer"
            >
              <option value="">All Genres</option>
              {Object.entries(GENRE_MAP).map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          {/* 2. Select Year */}
          <div className="flex flex-col gap-2">
            <label htmlFor="selectYear" className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Year
            </label>
            <select
              id="selectYear"
              name="selectyear"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="bg-gray-800/90 hover:bg-gray-800 text-white text-sm rounded-xl px-4 py-2.5 border border-gray-700 focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 transition-colors cursor-pointer"
            >
              <option value="">All Years</option>
              {YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          {/* 3. Select Rating */}
          <div className="flex flex-col gap-2">
            <label htmlFor="selectRating" className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Minimum Rating
            </label>
            <select
              id="selectRating"
              name="selectrating"
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              className="bg-gray-800/90 hover:bg-gray-800 text-white text-sm rounded-xl px-4 py-2.5 border border-gray-700 focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 transition-colors cursor-pointer"
            >
              {RATING_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* 4. Select Newest First / Sort By */}
          <div className="flex flex-col gap-2">
            <label htmlFor="selectNewestFirst" className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Sort By
            </label>
            <select
              id="selectNewestFirst"
              name="selectnewestfirst"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-gray-800/90 hover:bg-gray-800 text-white text-sm rounded-xl px-4 py-2.5 border border-gray-700 focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 transition-colors cursor-pointer"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="w-full sm:w-auto px-8 py-3 bg-red-600 hover:bg-red-700 text-white font-bold text-sm rounded-xl shadow-lg shadow-red-900/30 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
              <path d="M10 18h4v-2h-4v2zM3 6v2h18V6H3zm3 7h12v-2H6v2z" />
            </svg>
            Apply Filters
          </button>
        </div>
      </form>
    </div>
  );
};

export default FilterForm;

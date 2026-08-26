import React from 'react';
import { useSearchParams } from 'react-router-dom';
import FilterForm from './components/FilterForm';
import DiscoverRoute from '../DiscoverRoute';

const FilterRoute = () => {
  const [searchParams] = useSearchParams();

  // Check if any filter query parameter is present in the URL
  const hasQueries = Boolean(
    searchParams.get('genre') ||
    searchParams.get('year') ||
    searchParams.get('rating') ||
    searchParams.get('sort_by') ||
    searchParams.get('page')
  );

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8 flex flex-col gap-10">
      {/* 1. Filter Form is always rendered */}
      <FilterForm />

      {/* 2. Show DiscoverRoute if the URL has query parameters; otherwise show prompt */}
      {hasQueries ? (
        <div className="w-full">
          <DiscoverRoute />
        </div>
      ) : (
        <div className="text-center py-20 text-gray-500 bg-gray-900/20 border border-dashed border-gray-800 rounded-2xl flex flex-col items-center gap-3">
          <div className="text-4xl">🎬</div>
          <p className="text-base font-semibold text-gray-300">Ready to explore?</p>
          <p className="text-xs text-gray-500 max-w-md">
            Select your preferred genre, year, minimum rating, and sorting criteria above, then click Apply Filters.
          </p>
        </div>
      )}
    </div>
  );
};

export default FilterRoute;

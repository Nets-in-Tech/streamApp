import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

const Search = ({ className = '' }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [results, setResults] = useState({ movies: [], shows: [] });
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  // Debounce search query input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(searchTerm.trim());
    }, 300);

    return () => clearTimeout(handler);
  }, [searchTerm]);

  // Fetch results when debounced query updates
  useEffect(() => {
    if (!debouncedQuery) {
      setResults({ movies: [], shows: [] });
      setIsOpen(false);
      return;
    }

    const fetchSearchResults = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(debouncedQuery)}`);
        const data = await res.json();

        const movies = data.movies || (data.results || []).filter((item) => item.media_type === 'movie' || item.title);
        const shows = data.tv_shows || (data.results || []).filter((item) => item.media_type === 'tv' || item.name);

        setResults({ movies, shows });
        setIsOpen(true);
      } catch (error) {
        console.error('Error fetching search results:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSearchResults();
  }, [debouncedQuery]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (type, id) => {
    setIsOpen(false);
    setSearchTerm('');
    navigate(`/${type}/${id}`);
  };

  return (
    <div className={`relative w-full max-w-80 ${className}`} ref={dropdownRef}>
      <div className="relative flex items-center">
        {/* Search Icon inside the input field on the left */}
        <svg
          className="absolute left-2.5 sm:left-3 w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400 pointer-events-none fill-current"
          viewBox="0 0 24 24"
        >
          <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
        </svg>

        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search movies & shows..."
          className="w-full bg-gray-900 text-white text-xs sm:text-sm pl-8 sm:pl-9 pr-3 sm:pr-4 py-1.5 sm:py-2 rounded-full border border-gray-700 focus:outline-none focus:border-red-600 transition-colors placeholder:text-[11px] sm:placeholder:text-xs"
        />
      </div>

      {/* Dropdown List */}
      {isOpen && (
        <div className="absolute left-0 right-0 mt-2 bg-gray-900 border border-gray-800 rounded-lg shadow-2xl max-h-96 overflow-y-auto z-50 divide-y divide-gray-800">
          {loading && (
            <div className="p-4 text-xs text-gray-400 text-center">Searching...</div>
          )}

          {!loading && results.movies.length === 0 && results.shows.length === 0 && (
            <div className="p-4 text-xs text-gray-400 text-center">No results found.</div>
          )} 
          
          {!loading && (results.movies.length > 0 || results.shows.length > 0) && (
            <>
              {/* Movies Group */}
              {results.movies.length > 0 && (
                <div className="p-2 space-y-1">
                  <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-red-500 text-left">
                    Movies
                  </div>
                  {results.movies.slice(0, 5).map((item) => (
                    <div
                      key={item.id}
                      onClick={() => handleSelect('movie', item.id)}
                      className="flex items-center gap-3 px-2 py-1.5 hover:bg-gray-800 rounded cursor-pointer transition-colors group text-left"
                    >
                      {item.poster_path ? (
                        <img
                          src={`https://image.tmdb.org/t/p/w92${item.poster_path}`}
                          alt={item.title}
                          className="w-9 h-12 object-cover rounded bg-gray-800 flex-shrink-0"
                        />
                      ) : (
                        <div className="w-9 h-12 bg-gray-800 border border-gray-700 rounded flex-shrink-0 flex items-center justify-center text-[9px] text-gray-400 text-center px-0.5">
                          No Pic
                        </div>
                      )}
                      <div className="flex-1 min-w-0 text-left">
                        <div className="text-xs text-gray-200 group-hover:text-white font-medium truncate text-left">
                          {item.title}
                        </div>
                        {item.release_date && (
                          <div className="text-[10px] text-gray-400 text-left">
                            {item.release_date.split('-')[0]}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* TV Shows Group */}
              {results.shows.length > 0 && (
                <div className="p-2 space-y-1">
                  <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-red-500 text-left">
                    Shows
                  </div>
                  {results.shows.slice(0, 5).map((item) => (
                    <div
                      key={item.id}
                      onClick={() => handleSelect('tv', item.id)}
                      className="flex items-center gap-3 px-2 py-1.5 hover:bg-gray-800 rounded cursor-pointer transition-colors group text-left"
                    >
                      {item.poster_path ? (
                        <img
                          src={`https://image.tmdb.org/t/p/w92${item.poster_path}`}
                          alt={item.name}
                          className="w-9 h-12 object-cover rounded bg-gray-800 flex-shrink-0"
                        />
                      ) : (
                        <div className="w-9 h-12 bg-gray-800 border border-gray-700 rounded flex-shrink-0 flex items-center justify-center text-[9px] text-gray-400 text-center px-0.5">
                          No Pic
                        </div>
                      )}
                      <div className="flex-1 min-w-0 text-left">
                        <div className="text-xs text-gray-200 group-hover:text-white font-medium truncate text-left">
                          {item.name}
                        </div>
                        {item.first_air_date && (
                          <div className="text-[10px] text-gray-400 text-left">
                            {item.first_air_date.split('-')[0]}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default Search;
import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams, useLocation, useNavigate } from 'react-router-dom';
import MovieGrid from '../components/MovieGrid';
import { GENRE_MAP } from '../constants/genres';
import { useMediaType } from '../context/useMediaType';

const DiscoverRoute = () => {
  const { mediaType, page = '1', genreId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { activeType } = useMediaType();

  const [items, setItems] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Extract effective parameters from path params OR context OR query params
  const effectiveMediaType = mediaType || activeType || 'movie';
  const effectiveGenre = genreId || searchParams.get('genre') || '';
  const effectivePage = parseInt(searchParams.get('page') || page || '1', 10);
  const effectiveYear = searchParams.get('year') || '';
  const effectiveRating = searchParams.get('rating') || '';
  const effectiveSortBy = searchParams.get('sort_by') || 'popularity.desc';

  useEffect(() => {
    const fetchMedia = async () => {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams();
        queryParams.set('page', effectivePage.toString());

        if (effectiveGenre) {
          queryParams.set('genre', effectiveGenre);
        }
        if (effectiveYear) {
          queryParams.set('year', effectiveYear);
        }
        if (effectiveRating) {
          queryParams.set('rating', effectiveRating);
        }
        if (effectiveSortBy) {
          queryParams.set('sort_by', effectiveSortBy);
        }

        const res = await fetch(`/api/discover/${effectiveMediaType}?${queryParams.toString()}`);
        if (!res.ok) {
          throw new Error(`Discover API returned status ${res.status}`);
        }
        const data = await res.json();
        setItems(data.results || []);
        setTotalPages(Math.min(data.total_pages || 500, 500));
      } catch (error) {
        console.error('Error fetching discover data:', error);
        setItems([]);
      } finally {
        setLoading(false);
      }
    };

    fetchMedia();
  }, [
    effectiveMediaType,
    effectiveGenre,
    effectivePage,
    effectiveYear,
    effectiveRating,
    effectiveSortBy,
  ]);

  const handlePageChange = (newPage) => {
    const isFilterView = location.pathname.startsWith('/filter') || searchParams.toString().length > 0;

    if (isFilterView) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.set('page', newPage.toString());
      setSearchParams(nextParams);
    } else if (genreId) {
      navigate(`/genre/${effectiveMediaType}/${genreId}/${newPage}`);
    } else {
      navigate(`/discover/${effectiveMediaType}/${newPage}`);
    }
  };

  const genreName = effectiveGenre ? GENRE_MAP[Number(effectiveGenre)] : null;
  let sectionTitle = `Discover ${effectiveMediaType === 'tv' ? 'TV Shows' : 'Movies'}`;

  if (genreName && effectiveYear) {
    sectionTitle = `${genreName} Movies (${effectiveYear})`;
  } else if (genreName) {
    sectionTitle = `Discover ${genreName} ${effectiveMediaType === 'tv' ? 'Shows' : 'Movies'}`;
  } else if (location.pathname.startsWith('/filter') || searchParams.toString().length > 0) {
    sectionTitle = `Filtered ${effectiveMediaType === 'tv' ? 'TV Shows' : 'Movies'}`;
  }

  return (
    <div className="w-full">
      <div className="mb-6">
        <h2 className="text-2xl font-bold capitalize text-white tracking-wide border-l-4 border-red-600 pl-3">
          {sectionTitle}
        </h2>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-400 text-sm">Loading catalog...</p>
        </div>
      ) : (
        <MovieGrid
          movies={items}
          currentPage={effectivePage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          mediaType={effectiveMediaType}
        />
      )}
    </div>
  );
};

export default DiscoverRoute;
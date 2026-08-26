import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MovieGrid from '../components/MovieGrid';
import { useMediaType } from '../context/useMediaType';

const LatestRoute = () => {
  const { mediaType, page = '1' } = useParams();
  const navigate = useNavigate();
  const { activeType } = useMediaType();

  const [items, setItems] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const effectiveMediaType = mediaType || activeType || 'movie';
  const effectivePage = parseInt(page, 10) || 1;

  useEffect(() => {
    const fetchLatest = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/latest/${effectiveMediaType}?page=${effectivePage}`);
        if (!res.ok) {
          throw new Error(`Latest API returned status ${res.status}`);
        }
        const data = await res.json();
        setItems(data.results || []);
        setTotalPages(Math.min(data.total_pages || 500, 500));
      } catch (error) {
        console.error('Error fetching latest content:', error);
        setItems([]);
      } finally {
        setLoading(false);
      }
    };

    fetchLatest();
  }, [effectiveMediaType, effectivePage]);

  const handlePageChange = (newPage) => {
    navigate(`/latest/${effectiveMediaType}/${newPage}`);
  };

  const sectionTitle = `Latest ${effectiveMediaType === 'tv' ? 'TV Shows' : 'Movies'}`;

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
          <p className="text-gray-400 text-sm">Loading latest {effectiveMediaType === 'tv' ? 'TV shows' : 'movies'}...</p>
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

export default LatestRoute;

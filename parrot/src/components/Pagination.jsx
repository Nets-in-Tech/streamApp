import React from 'react';
import Button from './ui/Button';
import ScrollArrow from './ui/ScrollArrow';

const Pagination = ({ currentPage = 1, totalPages = 1, onPageChange }) => {
  if (totalPages <= 1) return null;
  const safeCurrentPage = Math.min(totalPages, Math.max(1, currentPage));

  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    const safeCurrentPage = Math.min(totalPages, Math.max(1, currentPage));

    let start = Math.max(1, safeCurrentPage - Math.floor(maxVisible / 2));
    let end = start + maxVisible - 1;

    if (end > totalPages) {
      end = totalPages;
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return { pages, showStartEllipsis: start > 1, showEndEllipsis: end < totalPages };
  };

  const { pages, showStartEllipsis, showEndEllipsis } = getPageNumbers();

  return (
    <div className="relative flex items-center justify-center gap-2 my-8 px-12 py-4 bg-black/40 rounded-lg max-w-xl mx-auto">
      <ScrollArrow
        direction="left"
        onClick={() => onPageChange(Math.max(1, safeCurrentPage - 1))}
        className="!static !translate-y-0 text-xs"
      />

      <div className="flex items-center gap-2 mx-4">
        {showStartEllipsis && (
          <>
            <Button
              onClick={() => onPageChange(1)}
              className="px-3 py-1 rounded bg-gray-800/80 hover:bg-gray-700 text-sm font-semibold"
            >
              1
            </Button>
            <span className="text-gray-500 font-bold px-1">...</span>
          </>
        )}

        {pages.map((page) => (
          <Button
            key={page}
            onClick={() => onPageChange(page)}
            className={`px-3 py-1 rounded text-sm font-semibold transition-all 
              ${page === safeCurrentPage
                ? 'bg-red-600 text-white font-bold scale-105'
                : 'bg-gray-800/80 hover:bg-gray-700 text-gray-300'
              }`}
              }`}
          >
            {page}
          </Button>
        ))}

        {showEndEllipsis && (
          <>
            <span className="text-gray-500 font-bold px-1">...</span>
            <Button
              onClick={() => onPageChange(totalPages)}
              className="px-3 py-1 rounded bg-gray-800/80 hover:bg-gray-700 text-sm font-semibold"
            >
              {totalPages}
            </Button>
          </>
        )}
      </div>

      <ScrollArrow
        direction="right"
        onClick={() => onPageChange(Math.min(totalPages, safeCurrentPage + 1))}
        className="!static !translate-y-0 text-xs"
      />
    </div >
  );
};

export default Pagination;
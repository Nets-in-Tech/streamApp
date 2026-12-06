// 404 handler
export const notFoundHandler = (req, res) => {
  res.status(404).json({ error: 'Route not found' });
};

// Global error handler
export const globalErrorHandler = (err, req, res, next) => {
  console.error('Server error:', err.message);

  if (err.response) {
    const { status, data } = err.response;
    return res.status(502).json({
      error: 'Upstream TMDB error',
      status,
      message: data?.status_message || 'Failed to fetch data from TMDB',
    });
  }

  if (err.code === 'ECONNREFUSED' || err.code === 'ECONNRESET') {
    return res.status(503).json({ error: 'TMDB service unavailable' });
  }

  res.status(500).json({ error: 'Internal server error', message: err.message });
};
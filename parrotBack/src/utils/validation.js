export const VALID_MEDIA_TYPES = ['movie', 'tv'];
export const VALID_TIME_WINDOWS = ['day', 'week'];

export function validateMediaType(mediaType, res) {
  if (!VALID_MEDIA_TYPES.includes(mediaType)) {
    res.status(400).json({
      error: `Invalid media type '${mediaType}'. Must be one of: ${VALID_MEDIA_TYPES.join(', ')}`,
    });
    return false;
  }
  return true;
}
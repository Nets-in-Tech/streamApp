import express from 'express';
import {
  getDiscoverMedia,
  getTrendingMedia,
  getLatestMedia,
  searchMedia,
  getMediaDetail,
  getMediaCredits,
  getMediaRecommendations,
} from '../controllers/mediaController.js';

const router = express.Router();

router.get('/discover/:mediaType', getDiscoverMedia);
router.get('/trending/:mediaType', getTrendingMedia);
router.get('/latest/:mediaType', getLatestMedia);
router.get('/search', searchMedia);

router.get(['/movie/:id', '/tv/:id'], getMediaDetail);
router.get(['/movie/:id/credits', '/tv/:id/credits'], getMediaCredits);
router.get(['/movie/:id/recommendations', '/tv/:id/recommendations'], getMediaRecommendations);

export default router;
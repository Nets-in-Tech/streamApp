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

router.get(['/:mediaType/:id'], getMediaDetail);
router.get(['/:mediaType/:id/credits'], getMediaCredits);
router.get(['/:mediaType/:id/recommendations'], getMediaRecommendations);

export default router;
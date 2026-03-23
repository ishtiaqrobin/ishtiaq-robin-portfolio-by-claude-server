// server/src/routes/reviewRoutes.js
import { Router } from 'express';
import {
  getReviews,
  getMyReview,
  submitReview,
  editReview,
  removeReview,
} from '../controllers/reviewController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { reviewLimiter } from '../middlewares/rateLimiter.js';

const router = Router();

router.get('/', getReviews);
router.get('/my', authenticate, getMyReview);
router.post('/', authenticate, reviewLimiter, submitReview);
router.put('/:id', authenticate, reviewLimiter, editReview);
router.delete('/:id', authenticate, removeReview);

export default router;
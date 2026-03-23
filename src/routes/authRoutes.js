// server/src/routes/authRoutes.js
import { Router } from 'express';
import { googleAuth, getMe, logout } from '../controllers/authController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authLimiter } from '../middlewares/rateLimiter.js';

const router = Router();

router.post('/google', authLimiter, googleAuth);
router.get('/me', authenticate, getMe);
router.post('/logout', logout);

export default router;
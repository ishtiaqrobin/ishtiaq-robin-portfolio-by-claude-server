// server/src/routes/aiRoutes.js

import { Router } from 'express';
import { chatWithAI, getSuggestions, clearConversation } from '../controllers/aiController.js';
import rateLimit from 'express-rate-limit';

const router = Router();

// AI chat rate limiter — প্রতি IP তে ১ মিনিটে ১৫ টা request
const aiChatLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 15,
  message: {
    success: false,
    message: 'Too many requests. Please wait a moment before asking again.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/chat', aiChatLimiter, chatWithAI);
router.get('/suggestions', getSuggestions);
router.post('/clear', clearConversation);

export default router;
// server/src/routes/contactRoutes.js
import { Router } from 'express';
import { submitContact, recordPageView, getViewCount } from '../controllers/contactController.js';
import { contactLimiter } from '../middlewares/rateLimiter.js';

const router = Router();

router.post('/', contactLimiter, submitContact);
router.post('/views', recordPageView);
router.get('/views/count', getViewCount);

export default router;
import { Router } from 'express';
import { me } from '../controllers/auth.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.get('/me', requireAuth, me);

export default router;

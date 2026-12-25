import { Router } from 'express';
import { changePassword, me, updateName } from '../controllers/auth.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { changePasswordSchema, updateNameSchema } from '../validators/auth.js';

const router = Router();
router.get('/me', requireAuth, me);
router.patch('/me', requireAuth, validate(updateNameSchema), updateName);
router.patch('/me/password', requireAuth, validate(changePasswordSchema), changePassword);

export default router;

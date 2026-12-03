import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  currentUserHandler,
  loginHandler,
  logoutHandler,
  registerHandler,
} from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { validateBody } from '../middleware/validate-body.js';
import { loginSchema, registerSchema } from '../validators/auth.schemas.js';

const router = Router();
const credentialsLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
});

router.post('/register', credentialsLimiter, validateBody(registerSchema), registerHandler);
router.post('/login', credentialsLimiter, validateBody(loginSchema), loginHandler);
router.post('/logout', logoutHandler);
router.get('/me', authenticate, currentUserHandler);

export default router;

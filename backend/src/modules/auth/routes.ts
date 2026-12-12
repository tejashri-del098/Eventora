import { Router } from 'express';
import type { AppContext } from '../../context.js';
import { currentUser, requireAuth } from '../../middleware/auth.js';
import { validateBody } from '../../middleware/validate.js';
import { loginUser } from './loginUser.js';
import { registerUser } from './registerUser.js';
import { loginSchema, registerSchema } from './schemas.js';

export function authRoutes(ctx: AppContext): Router {
  const router = Router();

  router.post('/register', validateBody(registerSchema), async (req, res) => {
    res.status(201).json(await registerUser(ctx, req.body));
  });

  router.post('/login', validateBody(loginSchema), async (req, res) => {
    res.json(await loginUser(ctx, req.body));
  });

  router.get('/me', requireAuth(ctx), (req, res) => {
    res.json(currentUser(req));
  });

  return router;
}

import { Router } from 'express';
import type { AppContext } from '../../context.js';
import { currentUser, requireAuth } from '../../middleware/auth.js';
import { recommendEvents, trendingEvents } from './recommendations.js';

/** GET /api/events/recommended and /api/events/trending — mounted before "/:id". */
export function recommendationRoutes(ctx: AppContext): Router {
  const router = Router();
  router.get('/recommended', requireAuth(ctx), async (req, res) => {
    res.json(await recommendEvents(ctx, currentUser(req).id));
  });
  router.get('/trending', requireAuth(ctx), async (_req, res) => {
    res.json(await trendingEvents(ctx));
  });
  return router;
}

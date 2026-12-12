import { Router } from 'express';
import type { AppContext } from '../../context.js';
import { currentUser, requireAuth } from '../../middleware/auth.js';
import { joinWaitlist, leaveWaitlist, listMyWaitlist } from './waitlist.js';

/** POST/DELETE /api/events/:id/waitlist — mounted under /api/events. */
export function waitlistEventRoutes(ctx: AppContext): Router {
  const router = Router();
  router.post('/:id/waitlist', requireAuth(ctx), async (req, res) => {
    res.status(201).json(await joinWaitlist(ctx, currentUser(req).id, req.params.id));
  });
  router.delete('/:id/waitlist', requireAuth(ctx), async (req, res) => {
    await leaveWaitlist(ctx, currentUser(req).id, req.params.id);
    res.status(204).end();
  });
  return router;
}

/** GET /api/waitlist/me */
export function waitlistRoutes(ctx: AppContext): Router {
  const router = Router();
  router.get('/me', requireAuth(ctx), async (req, res) => {
    res.json(await listMyWaitlist(ctx, currentUser(req).id));
  });
  return router;
}

import { Router } from 'express';
import type { AppContext } from '../../context.js';
import { currentUser, requireAuth } from '../../middleware/auth.js';
import { listSaved, saveEvent, unsaveEvent } from './savedEvents.js';

/** POST/DELETE /api/events/:id/save — mounted under /api/events. */
export function savedEventRoutes(ctx: AppContext): Router {
  const router = Router();
  router.post('/:id/save', requireAuth(ctx), async (req, res) => {
    await saveEvent(ctx, currentUser(req).id, req.params.id);
    res.status(201).json({ saved: true });
  });
  router.delete('/:id/save', requireAuth(ctx), async (req, res) => {
    await unsaveEvent(ctx, currentUser(req).id, req.params.id);
    res.status(204).end();
  });
  return router;
}

/** GET /api/saved */
export function savedRoutes(ctx: AppContext): Router {
  const router = Router();
  router.get('/', requireAuth(ctx), async (req, res) => {
    res.json(await listSaved(ctx, currentUser(req).id));
  });
  return router;
}

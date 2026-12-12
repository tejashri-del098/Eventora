import { Router } from 'express';
import type { AppContext } from '../../context.js';
import { currentUser, requireAuth } from '../../middleware/auth.js';
import { listNotifications } from './listNotifications.js';
import { markAllRead, markRead } from './markRead.js';

/** /api/notifications */
export function notificationRoutes(ctx: AppContext): Router {
  const router = Router();
  router.use(requireAuth(ctx));

  router.get('/', async (req, res) => {
    res.json(await listNotifications(ctx, currentUser(req).id));
  });

  router.post('/read-all', async (req, res) => {
    res.json({ updated: await markAllRead(ctx, currentUser(req).id) });
  });

  router.post('/:id/read', async (req, res) => {
    await markRead(ctx, currentUser(req).id, req.params.id);
    res.json({ ok: true });
  });

  return router;
}

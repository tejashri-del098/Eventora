import { Router } from 'express';
import { z } from 'zod';
import type { AppContext } from '../../context.js';
import { requireAdmin, requireAuth } from '../../middleware/auth.js';
import { validateBody, validateQuery } from '../../middleware/validate.js';
import { listAttendees } from './attendees.js';
import { checkIn, checkInSchema } from './checkIn.js';
import { exportBookingsCsv } from './exportBookingsCsv.js';
import { getStats } from './getStats.js';
import { adminEventsQuerySchema, bulkStatusSchema, bulkUpdateStatus, listAdminEvents } from './manageEvents.js';

/** /api/admin — every route is admin only. */
export function adminRoutes(ctx: AppContext): Router {
  const router = Router();
  router.use(requireAuth(ctx), requireAdmin);

  router.get('/stats', async (_req, res) => {
    res.json(await getStats(ctx));
  });

  router.get('/events', validateQuery(adminEventsQuerySchema), async (_req, res) => {
    res.json(await listAdminEvents(ctx, res.locals.query));
  });

  router.patch('/events/status', validateBody(bulkStatusSchema), async (req, res) => {
    res.json(await bulkUpdateStatus(ctx, req.body));
  });

  router.get('/events/:id/attendees', async (req, res) => {
    res.json(await listAttendees(ctx, req.params.id));
  });

  router.get('/bookings/export.csv', validateQuery(z.object({ eventId: z.string().optional() })), async (_req, res) => {
    const csv = await exportBookingsCsv(ctx, res.locals.query.eventId);
    const stamp = ctx.clock.now().toISOString().slice(0, 10);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="eventora-bookings-${stamp}.csv"`);
    res.send(csv);
  });

  router.post('/check-in', validateBody(checkInSchema), async (req, res) => {
    res.json(await checkIn(ctx, req.body));
  });

  router.get('/check-in/:code', async (req, res) => {
    res.json(await checkIn(ctx, { code: req.params.code, eventId: req.query.eventId as string | undefined }, { preview: true }));
  });

  return router;
}

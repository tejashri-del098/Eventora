import { Router } from 'express';
import type { AppContext } from '../../context.js';
import { currentUser, requireAdmin, requireAuth } from '../../middleware/auth.js';
import { validateBody, validateQuery } from '../../middleware/validate.js';
import { addSeats } from './addSeats.js';
import { createEvent } from './createEvent.js';
import { deleteEvent } from './deleteEvent.js';
import { getEvent } from './getEvent.js';
import { listUpcomingEvents } from './listUpcomingEvents.js';
import { addSeatsSchema, createEventSchema, searchQuerySchema, updateEventSchema } from './schemas.js';
import { searchEvents } from './searchEvents.js';
import { updateEvent } from './updateEvent.js';

/** /api/events — every route requires a logged-in user. */
export function eventRoutes(ctx: AppContext): Router {
  const router = Router();
  router.use(requireAuth(ctx));

  router.get('/', async (_req, res) => {
    res.json(await listUpcomingEvents(ctx));
  });

  // Must be registered before "/:id" so "search" is not treated as an id.
  router.get('/search', validateQuery(searchQuerySchema), async (_req, res) => {
    res.json(await searchEvents(ctx, res.locals.query));
  });

  router.post('/', requireAdmin, validateBody(createEventSchema), async (req, res) => {
    res.status(201).json(await createEvent(ctx, req.body));
  });

  router.get('/:id', async (req, res) => {
    res.json(await getEvent(ctx, currentUser(req), req.params.id));
  });

  router.put('/:id', requireAdmin, validateBody(updateEventSchema), async (req, res) => {
    const { after } = await updateEvent(ctx, req.params.id, req.body);
    res.json(after);
  });

  router.delete('/:id', requireAdmin, async (req, res) => {
    await deleteEvent(ctx, req.params.id);
    res.status(204).end();
  });

  router.post('/:id/add-seats', requireAdmin, validateBody(addSeatsSchema), async (req, res) => {
    const { event } = await addSeats(ctx, req.params.id, req.body.seats);
    res.json(event);
  });

  return router;
}

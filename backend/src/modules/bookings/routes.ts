import { Router } from 'express';
import type { AppContext } from '../../context.js';
import { currentUser, requireAuth } from '../../middleware/auth.js';
import { validateBody } from '../../middleware/validate.js';
import { bookTickets } from './bookTickets.js';
import { cancelBooking } from './cancelBooking.js';
import { getBooking } from './getBooking.js';
import { listMyBookings } from './listMyBookings.js';
import { bookTicketsSchema } from './schemas.js';

/** POST /api/events/:id/book — mounted under /api/events. */
export function bookingEventRoutes(ctx: AppContext): Router {
  const router = Router();
  router.post('/:id/book', requireAuth(ctx), validateBody(bookTicketsSchema), async (req, res) => {
    const booking = await bookTickets(ctx, { userId: currentUser(req).id, eventId: req.params.id, tickets: req.body.tickets });
    res.status(201).json(booking);
  });
  return router;
}

/** /api/bookings */
export function bookingRoutes(ctx: AppContext): Router {
  const router = Router();
  router.use(requireAuth(ctx));

  router.get('/me', async (req, res) => {
    res.json(await listMyBookings(ctx, currentUser(req).id));
  });

  router.get('/:id', async (req, res) => {
    res.json(await getBooking(ctx, currentUser(req), req.params.id));
  });

  router.post('/:id/cancel', async (req, res) => {
    const { booking } = await cancelBooking(ctx, { userId: currentUser(req).id, bookingId: req.params.id });
    res.json(booking);
  });

  return router;
}

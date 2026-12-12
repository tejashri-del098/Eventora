import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import type { AppContext } from './context.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { adminRoutes } from './modules/admin/routes.js';
import { authRoutes } from './modules/auth/routes.js';
import { bookingEventRoutes, bookingRoutes } from './modules/bookings/routes.js';
import { eventRoutes } from './modules/events/routes.js';
import { notificationRoutes } from './modules/notifications/routes.js';
import { recommendationRoutes } from './modules/recommendations/routes.js';
import { reviewRoutes } from './modules/reviews/routes.js';
import { savedEventRoutes, savedRoutes } from './modules/saved/routes.js';
import { waitlistEventRoutes, waitlistRoutes } from './modules/waitlist/routes.js';

/**
 * Builds the Express application. All dependencies arrive through `ctx`
 * so tests can inject a test database and a fixed clock.
 */
export function createApp(ctx: AppContext): Express {
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({ origin: env.corsOrigin }));
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/auth', authRoutes(ctx));
  app.use(
    '/api/events',
    recommendationRoutes(ctx), // before eventRoutes so "/recommended" is not read as an id
    bookingEventRoutes(ctx),
    savedEventRoutes(ctx),
    waitlistEventRoutes(ctx),
    reviewRoutes(ctx),
    eventRoutes(ctx),
  );
  app.use('/api/bookings', bookingRoutes(ctx));
  app.use('/api/saved', savedRoutes(ctx));
  app.use('/api/waitlist', waitlistRoutes(ctx));
  app.use('/api/notifications', notificationRoutes(ctx));
  app.use('/api/admin', adminRoutes(ctx));

  app.use('/api', notFoundHandler);
  app.use(errorHandler);
  return app;
}

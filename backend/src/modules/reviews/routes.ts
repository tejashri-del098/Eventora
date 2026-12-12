import { Router } from 'express';
import type { AppContext } from '../../context.js';
import { currentUser, requireAuth } from '../../middleware/auth.js';
import { validateBody } from '../../middleware/validate.js';
import { createReview, createReviewSchema, listReviews } from './reviews.js';

/** /api/events/:id/reviews — mounted under /api/events. */
export function reviewRoutes(ctx: AppContext): Router {
  const router = Router();
  router.get('/:id/reviews', requireAuth(ctx), async (req, res) => {
    res.json(await listReviews(ctx, req.params.id));
  });
  router.post('/:id/reviews', requireAuth(ctx), validateBody(createReviewSchema), async (req, res) => {
    const review = await createReview(ctx, { userId: currentUser(req).id, eventId: req.params.id, ...req.body });
    res.status(201).json(review);
  });
  return router;
}

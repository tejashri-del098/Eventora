import { Prisma } from '@prisma/client';
import { z } from 'zod';
import type { AppContext } from '../../context.js';
import { BusinessRuleError, ConflictError } from '../../lib/errors.js';
import { findEventOrThrow } from '../events/findEvent.js';
import { hasStarted } from '../events/mapper.js';

export const createReviewSchema = z.object({
  rating: z.number({ error: 'Rating must be a number from 1 to 5.' }).int('Rating must be a whole number.').min(1).max(5),
  comment: z.string().trim().max(1000).default(''),
});

export type ReviewDto = { id: string; rating: number; comment: string; createdAt: string; author: { name: string } };

/**
 * Verified reviews: only people with a confirmed booking can review, only once
 * the event has started, and only once per event.
 */
export async function createReview(
  ctx: AppContext,
  input: { userId: string; eventId: string; rating: number; comment: string },
): Promise<ReviewDto> {
  const event = await findEventOrThrow(ctx, input.eventId);
  const attended = await ctx.db.booking.count({ where: { userId: input.userId, eventId: event.id, status: 'CONFIRMED' } });

  if (!hasStarted(event, ctx.clock.now()) || attended === 0) {
    throw new BusinessRuleError('REVIEW_NOT_ALLOWED', 'You can review an event after attending it with a confirmed booking.');
  }

  try {
    const review = await ctx.db.review.create({
      data: { userId: input.userId, eventId: event.id, rating: input.rating, comment: input.comment, createdAt: ctx.clock.now() },
      include: { user: true },
    });
    return toReviewDto(review);
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      throw new ConflictError('ALREADY_REVIEWED', 'You have already reviewed this event.');
    }
    throw err;
  }
}

function toReviewDto(review: { id: string; rating: number; comment: string; createdAt: Date; user: { name: string } }): ReviewDto {
  return {
    id: review.id,
    rating: review.rating,
    comment: review.comment,
    createdAt: review.createdAt.toISOString(),
    author: { name: review.user.name },
  };
}

/** Average (1 decimal), count, 1–5 star distribution and the latest reviews. */
export async function listReviews(ctx: AppContext, eventId: string) {
  await findEventOrThrow(ctx, eventId);
  const reviews = await ctx.db.review.findMany({ where: { eventId }, include: { user: true }, orderBy: { createdAt: 'desc' } });

  const distribution: Record<1 | 2 | 3 | 4 | 5, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const r of reviews) distribution[r.rating as 1 | 2 | 3 | 4 | 5]++;
  const total = reviews.reduce((sum, r) => sum + r.rating, 0);

  return {
    average: reviews.length ? Math.round((total / reviews.length) * 10) / 10 : null,
    count: reviews.length,
    distribution,
    items: reviews.map(toReviewDto),
  };
}

import type { AppContext } from '../../context.js';
import { NotFoundError } from '../../lib/errors.js';
import type { UserDto } from '../auth/tokens.js';
import { hasStarted, loadReviewStats, toEventDto, type EventDto } from './mapper.js';

export type MyReview = { id: string; rating: number; comment: string; createdAt: string };

export type EventDetailDto = EventDto & {
  isSaved: boolean;
  onWaitlist: boolean;
  myReview: MyReview | null;
  canReview: boolean;
};

/** Event details plus flags personalised for the viewer. Drafts are admin-only. */
export async function getEvent(ctx: AppContext, viewer: UserDto, eventId: string): Promise<EventDetailDto> {
  const event = await ctx.db.event.findUnique({ where: { id: eventId } });
  if (!event || (event.status !== 'PUBLISHED' && viewer.role !== 'ADMIN')) {
    throw new NotFoundError('Event not found.');
  }

  const now = ctx.clock.now();
  const key = { userId_eventId: { userId: viewer.id, eventId } };
  const [saved, waitlist, review, attended, stats] = await Promise.all([
    ctx.db.savedEvent.findUnique({ where: key }),
    ctx.db.waitlistEntry.findUnique({ where: key }),
    ctx.db.review.findUnique({ where: key }),
    ctx.db.booking.count({ where: { userId: viewer.id, eventId, status: 'CONFIRMED' } }),
    loadReviewStats(ctx.db, [eventId]),
  ]);

  return {
    ...toEventDto(event, now, stats.get(eventId)),
    isSaved: Boolean(saved),
    onWaitlist: Boolean(waitlist),
    myReview: review
      ? { id: review.id, rating: review.rating, comment: review.comment, createdAt: review.createdAt.toISOString() }
      : null,
    canReview: !review && attended > 0 && hasStarted(event, now),
  };
}

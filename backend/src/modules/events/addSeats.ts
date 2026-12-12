import type { AppContext } from '../../context.js';
import { findEventOrThrow } from './findEvent.js';
import { notifyWaitlist } from '../waitlist/waitlist.js';
import { loadReviewStats, toEventDto, type EventDto } from './mapper.js';

/** Admin: adds capacity. Returns the updated event and whether it was sold out before. */
export async function addSeats(ctx: AppContext, eventId: string, seats: number): Promise<{ event: EventDto; wasSoldOut: boolean }> {
  const before = await findEventOrThrow(ctx, eventId);
  const updated = await ctx.db.event.update({
    where: { id: eventId },
    data: { seatsAvailable: { increment: seats }, totalSeats: { increment: seats } },
  });
  if (before.seatsAvailable <= 0) await notifyWaitlist(ctx, eventId);
  const stats = await loadReviewStats(ctx.db, [eventId]);
  return { event: toEventDto(updated, ctx.clock.now(), stats.get(eventId)), wasSoldOut: before.seatsAvailable <= 0 };
}

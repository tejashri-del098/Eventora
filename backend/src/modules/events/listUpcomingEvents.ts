import type { AppContext } from '../../context.js';
import { toEventDtos, type EventDto } from './mapper.js';

/** All published events that have not started yet, soonest first. */
export async function listUpcomingEvents(ctx: AppContext): Promise<EventDto[]> {
  const now = ctx.clock.now();
  const events = await ctx.db.event.findMany({
    where: { status: 'PUBLISHED', startsAt: { gt: now } },
    orderBy: { startsAt: 'asc' },
  });
  return toEventDtos(ctx.db, events, now);
}

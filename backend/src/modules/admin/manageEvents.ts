import type { Event } from '@prisma/client';
import { z } from 'zod';
import type { AppContext } from '../../context.js';
import { EVENT_STATUSES } from '../events/schemas.js';
import { ticketsSold, toEventDtos, type EventDto } from '../events/mapper.js';

export const adminEventsQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  status: z.enum(EVENT_STATUSES).optional(),
  sort: z.enum(['date', 'bookings', 'popularity', 'name']).default('date'),
});

export const bulkStatusSchema = z.object({
  ids: z.array(z.string().min(1)).min(1, 'Select at least one event.').max(100),
  status: z.enum(EVENT_STATUSES),
});

const sellThrough = (e: Event) => (e.totalSeats ? ticketsSold(e) / e.totalSeats : 0);
const SORTERS: Record<z.infer<typeof adminEventsQuerySchema>['sort'], (a: Event, b: Event) => number> = {
  date: (a, b) => a.startsAt.getTime() - b.startsAt.getTime(),
  bookings: (a, b) => ticketsSold(b) - ticketsSold(a),
  popularity: (a, b) => sellThrough(b) - sellThrough(a),
  name: (a, b) => a.name.localeCompare(b.name),
};

/** Every event (drafts and past included) for the admin table. */
export async function listAdminEvents(ctx: AppContext, query: z.infer<typeof adminEventsQuerySchema>): Promise<EventDto[]> {
  const events = await ctx.db.event.findMany({ where: query.status ? { status: query.status } : {} });
  const needle = query.q?.toLowerCase();
  const filtered = needle
    ? events.filter((e) => [e.name, e.code, e.venue, e.city].some((v) => v.toLowerCase().includes(needle)))
    : events;
  return toEventDtos(ctx.db, filtered.sort(SORTERS[query.sort]), ctx.clock.now());
}

/** Publish or unpublish many events at once. */
export async function bulkUpdateStatus(ctx: AppContext, input: z.infer<typeof bulkStatusSchema>): Promise<{ updated: number }> {
  const result = await ctx.db.event.updateMany({ where: { id: { in: input.ids } }, data: { status: input.status } });
  return { updated: result.count };
}

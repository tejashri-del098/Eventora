import type { Event, Prisma } from '@prisma/client';
import type { AppContext } from '../../context.js';
import { toCents } from '../../lib/money.js';
import { ticketsSold, toEventDtos, type EventDto } from './mapper.js';
import type { SearchQuery } from './schemas.js';

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 24 * 60 * 60 * 1000;

/** A date-only upper bound covers that entire day. */
function endBound(to: string): Date {
  return DATE_ONLY.test(to) ? new Date(Date.parse(`${to}T00:00:00.000Z`) + DAY_MS - 1) : new Date(to);
}

/** SQLite's `contains` is case-sensitive for non-ASCII, so text matching is done on lowercased values. */
const includesText = (value: string, needle: string) => value.toLowerCase().includes(needle.toLowerCase());

const SORTERS: Record<SearchQuery['sort'], (a: Event, b: Event) => number> = {
  date: (a, b) => a.startsAt.getTime() - b.startsAt.getTime(),
  price_asc: (a, b) => a.priceCents - b.priceCents || a.startsAt.getTime() - b.startsAt.getTime(),
  price_desc: (a, b) => b.priceCents - a.priceCents || a.startsAt.getTime() - b.startsAt.getTime(),
  popularity: (a, b) => ticketsSold(b) - ticketsSold(a) || a.startsAt.getTime() - b.startsAt.getTime(),
};

/**
 * Searches upcoming published events by name, venue/city, category,
 * date range and price range. All filters combine with AND.
 */
export async function searchEvents(ctx: AppContext, query: SearchQuery): Promise<EventDto[]> {
  const now = ctx.clock.now();
  const from = query.from ? new Date(query.from) : now;

  const where: Prisma.EventWhereInput = {
    status: 'PUBLISHED',
    startsAt: { gt: from > now ? new Date(from.getTime() - 1) : now, ...(query.to ? { lte: endBound(query.to) } : {}) },
    ...(query.category ? { category: query.category } : {}),
    priceCents: {
      ...(query.minPrice !== undefined ? { gte: toCents(query.minPrice) } : {}),
      ...(query.maxPrice !== undefined ? { lte: toCents(query.maxPrice) } : {}),
    },
  };

  const candidates = await ctx.db.event.findMany({ where });
  const matches = candidates
    .filter((e) => !query.q || includesText(e.name, query.q))
    .filter((e) => !query.venue || includesText(e.venue, query.venue) || includesText(e.city, query.venue))
    .sort(SORTERS[query.sort]);

  return toEventDtos(ctx.db, matches, now);
}

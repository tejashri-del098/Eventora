import type { Event } from '@prisma/client';
import type { AppContext } from '../../context.js';
import { ticketsSold, toEventDtos, type EventDto } from '../events/mapper.js';

const LIMIT = 8;
const SAVED_WEIGHT = 2;
const BOOKED_WEIGHT = 3;

const byPopularity = (a: Event, b: Event) => ticketsSold(b) - ticketsSold(a) || a.startsAt.getTime() - b.startsAt.getTime();

async function upcomingPublished(ctx: AppContext): Promise<Event[]> {
  return ctx.db.event.findMany({ where: { status: 'PUBLISHED', startsAt: { gt: ctx.clock.now() } } });
}

/** Upcoming events ranked by tickets sold. */
export async function trendingEvents(ctx: AppContext): Promise<EventDto[]> {
  const events = (await upcomingPublished(ctx)).sort(byPopularity).slice(0, LIMIT);
  return toEventDtos(ctx.db, events, ctx.clock.now());
}

/**
 * Explainable recommendations without ML: categories the user saved (×2) or
 * booked (×3) give upcoming events in those categories a score. Events the
 * user already booked and sold-out events are skipped. New users see what's popular.
 */
export async function recommendEvents(ctx: AppContext, userId: string): Promise<{ reason: string; events: EventDto[] }> {
  const [saved, booked] = await Promise.all([
    ctx.db.savedEvent.findMany({ where: { userId }, include: { event: { select: { category: true } } } }),
    ctx.db.booking.findMany({ where: { userId, status: 'CONFIRMED' }, include: { event: { select: { category: true } } } }),
  ]);

  const affinity = new Map<string, number>();
  for (const s of saved) affinity.set(s.event.category, (affinity.get(s.event.category) ?? 0) + SAVED_WEIGHT);
  for (const b of booked) affinity.set(b.event.category, (affinity.get(b.event.category) ?? 0) + BOOKED_WEIGHT);

  const bookedIds = new Set(booked.map((b) => b.eventId));
  const candidates = (await upcomingPublished(ctx)).filter((e) => e.seatsAvailable > 0 && !bookedIds.has(e.id));

  if (affinity.size === 0) {
    const popular = candidates.sort(byPopularity).slice(0, LIMIT);
    return { reason: 'Popular right now', events: await toEventDtos(ctx.db, popular, ctx.clock.now()) };
  }

  const score = (e: Event) => affinity.get(e.category) ?? 0;
  const ranked = candidates.sort((a, b) => score(b) - score(a) || byPopularity(a, b)).slice(0, LIMIT);
  const topCategories = [...affinity.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 2)
    .map(([category]) => category);

  return {
    reason: `Because you like ${topCategories.join(' & ')} events`,
    events: await toEventDtos(ctx.db, ranked, ctx.clock.now()),
  };
}

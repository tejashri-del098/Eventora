import type { AppContext } from '../../context.js';
import { fromCents } from '../../lib/money.js';
import { ticketsSold } from '../events/mapper.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const TREND_DAYS = 30;
const isoDay = (d: Date) => d.toISOString().slice(0, 10);

/** Analytics for the admin overview. Revenue only counts confirmed bookings. */
export async function getStats(ctx: AppContext) {
  const now = ctx.clock.now();
  const [events, confirmed, cancellations] = await Promise.all([
    ctx.db.event.findMany(),
    ctx.db.booking.findMany({ where: { status: 'CONFIRMED' }, select: { eventId: true, tickets: true, totalPriceCents: true, createdAt: true } }),
    ctx.db.booking.count({ where: { status: 'CANCELLED' } }),
  ]);

  const upcoming = events.filter((e) => e.status === 'PUBLISHED' && e.startsAt > now);
  const revenueByEvent = new Map<string, number>();
  for (const b of confirmed) revenueByEvent.set(b.eventId, (revenueByEvent.get(b.eventId) ?? 0) + b.totalPriceCents);

  // Zero-filled daily series for the last 30 days (UTC), oldest first.
  const today = Date.parse(`${isoDay(now)}T00:00:00.000Z`);
  const days = new Map<string, { date: string; tickets: number; revenue: number }>();
  for (let i = TREND_DAYS - 1; i >= 0; i--) {
    const date = isoDay(new Date(today - i * DAY_MS));
    days.set(date, { date, tickets: 0, revenue: 0 });
  }
  for (const b of confirmed) {
    const day = days.get(isoDay(b.createdAt));
    if (day) {
      day.tickets += b.tickets;
      day.revenue += b.totalPriceCents;
    }
  }

  const byCategory = new Map<string, number>();
  for (const e of events) {
    const sold = ticketsSold(e);
    if (sold > 0) byCategory.set(e.category, (byCategory.get(e.category) ?? 0) + sold);
  }

  const topEvents = events
    .map((e) => ({
      id: e.id,
      name: e.name,
      ticketsSold: ticketsSold(e),
      revenue: fromCents(revenueByEvent.get(e.id) ?? 0),
      sellThrough: e.totalSeats ? Math.round((ticketsSold(e) / e.totalSeats) * 100) / 100 : 0,
    }))
    .sort((a, b) => b.ticketsSold - a.ticketsSold || b.revenue - a.revenue)
    .slice(0, 5);

  return {
    totals: {
      revenue: fromCents(confirmed.reduce((sum, b) => sum + b.totalPriceCents, 0)),
      ticketsSold: confirmed.reduce((sum, b) => sum + b.tickets, 0),
      seatsRemaining: upcoming.reduce((sum, e) => sum + e.seatsAvailable, 0),
      upcomingEvents: upcoming.length,
      bookings: confirmed.length,
      cancellations,
    },
    bookingsByDay: [...days.values()].map((d) => ({ ...d, revenue: fromCents(d.revenue) })),
    topEvents,
    byCategory: [...byCategory.entries()].map(([category, sold]) => ({ category, ticketsSold: sold })),
  };
}

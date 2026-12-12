import type { AppContext } from '../../context.js';
import { loadReviewStats } from '../events/mapper.js';
import { toBookingDto, type BookingDto } from './mapper.js';

/** The user's bookings, newest first, each with its event. */
export async function listMyBookings(ctx: AppContext, userId: string): Promise<BookingDto[]> {
  const now = ctx.clock.now();
  const bookings = await ctx.db.booking.findMany({
    where: { userId },
    include: { event: true },
    orderBy: { createdAt: 'desc' },
  });
  const stats = await loadReviewStats(ctx.db, [...new Set(bookings.map((b) => b.eventId))]);
  return bookings.map((b) => toBookingDto(b, now, stats.get(b.eventId)));
}

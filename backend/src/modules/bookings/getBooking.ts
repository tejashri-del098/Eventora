import type { AppContext } from '../../context.js';
import { NotFoundError } from '../../lib/errors.js';
import type { UserDto } from '../auth/tokens.js';
import { loadReviewStats } from '../events/mapper.js';
import { toBookingDto, type BookingDto } from './mapper.js';

/** A single booking. Other users get a 404 so booking ids can't be probed. */
export async function getBooking(ctx: AppContext, viewer: UserDto, bookingId: string): Promise<BookingDto> {
  const booking = await ctx.db.booking.findUnique({ where: { id: bookingId }, include: { event: true } });
  if (!booking || (booking.userId !== viewer.id && viewer.role !== 'ADMIN')) {
    throw new NotFoundError('Booking not found.');
  }
  const stats = await loadReviewStats(ctx.db, [booking.eventId]);
  return toBookingDto(booking, ctx.clock.now(), stats.get(booking.eventId));
}

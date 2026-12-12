import type { AppContext } from '../../context.js';
import { BusinessRuleError, ConflictError, ForbiddenError, NotFoundError } from '../../lib/errors.js';
import { hasStarted } from '../events/mapper.js';
import { notify } from '../notifications/notify.js';
import { notifyWaitlist } from '../waitlist/waitlist.js';
import { toBookingDto, type BookingDto } from './mapper.js';

const alreadyCancelled = () => new ConflictError('BOOKING_ALREADY_CANCELLED', 'This booking has already been cancelled.');

/**
 * Cancels a booking. Only its owner may cancel, only before the event starts,
 * and only once. The booking's tickets go back to the event's available seats.
 */
export async function cancelBooking(
  ctx: AppContext,
  input: { userId: string; bookingId: string },
): Promise<{ booking: BookingDto; wasSoldOut: boolean }> {
  const now = ctx.clock.now();
  const booking = await ctx.db.booking.findUnique({ where: { id: input.bookingId }, include: { event: true } });

  if (!booking) throw new NotFoundError('Booking not found.');
  if (booking.userId !== input.userId) {
    throw new ForbiddenError('Only the person who made this booking can cancel it.', 'NOT_BOOKING_OWNER');
  }
  if (booking.status === 'CANCELLED') throw alreadyCancelled();
  if (hasStarted(booking.event, now)) {
    throw new BusinessRuleError('EVENT_STARTED', 'This event has already started, so the booking can no longer be cancelled.');
  }

  const result = await ctx.db.$transaction(async (tx) => {
    // Conditional update: if a parallel request already cancelled it, count is 0.
    const flipped = await tx.booking.updateMany({
      where: { id: booking.id, status: 'CONFIRMED' },
      data: { status: 'CANCELLED', cancelledAt: now },
    });
    if (flipped.count === 0) throw alreadyCancelled();

    const before = await tx.event.findUniqueOrThrow({ where: { id: booking.eventId } });
    await tx.event.update({ where: { id: booking.eventId }, data: { seatsAvailable: { increment: booking.tickets } } });
    const updated = await tx.booking.findUniqueOrThrow({ where: { id: booking.id }, include: { event: true } });
    return { updated, wasSoldOut: before.seatsAvailable <= 0 };
  });

  await notify(ctx, input.userId, {
    type: 'BOOKING_CANCELLED',
    title: 'Booking cancelled',
    body: `Your booking ${booking.ticketCode} for ${booking.event.name} was cancelled and its ${booking.tickets} ticket${booking.tickets > 1 ? 's were' : ' was'} released.`,
    link: '/bookings',
  });
  if (result.wasSoldOut) await notifyWaitlist(ctx, booking.eventId);

  return { booking: toBookingDto(result.updated, now), wasSoldOut: result.wasSoldOut };
}

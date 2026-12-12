import type { AppContext } from '../../context.js';
import { ConflictError } from '../../lib/errors.js';
import { findEventOrThrow } from './findEvent.js';
import { hasStarted } from './mapper.js';

/**
 * Admin: deletes an event. If people still hold confirmed tickets for an
 * upcoming event we refuse, so their tickets never silently disappear.
 */
export async function deleteEvent(ctx: AppContext, eventId: string): Promise<void> {
  const event = await findEventOrThrow(ctx, eventId);

  if (!hasStarted(event, ctx.clock.now())) {
    const activeBookings = await ctx.db.booking.count({ where: { eventId, status: 'CONFIRMED' } });
    if (activeBookings > 0) {
      throw new ConflictError(
        'EVENT_HAS_BOOKINGS',
        `This event has ${activeBookings} active booking(s). Unpublish it instead, or wait until bookings are cancelled.`,
      );
    }
  }

  await ctx.db.$transaction([
    ctx.db.booking.deleteMany({ where: { eventId } }),
    ctx.db.event.delete({ where: { id: eventId } }),
  ]);
}

import type { Prisma } from '@prisma/client';
import type { AppContext } from '../../context.js';
import { BusinessRuleError } from '../../lib/errors.js';
import { toCents } from '../../lib/money.js';
import { notifyMany, shortDate } from '../notifications/notify.js';
import { duplicateCodeError } from './createEvent.js';
import { findEventOrThrow } from './findEvent.js';
import { loadReviewStats, ticketsSold, toEventDto, type EventDto } from './mapper.js';
import type { UpdateEventInput } from './schemas.js';

export type EventChange = { before: { startsAt: Date; venue: string }; after: EventDto };

/**
 * Admin: partially updates an event. Changing the code must keep it unique and
 * capacity can never drop below the tickets already sold.
 */
export async function updateEvent(ctx: AppContext, eventId: string, input: UpdateEventInput): Promise<EventChange> {
  const event = await findEventOrThrow(ctx, eventId);

  if (input.code && input.code !== event.code) {
    const clash = await ctx.db.event.findUnique({ where: { code: input.code } });
    if (clash) throw duplicateCodeError(input.code);
  }

  const data: Prisma.EventUpdateInput = {
    code: input.code,
    name: input.name,
    description: input.description,
    venue: input.venue,
    city: input.city,
    category: input.category,
    startsAt: input.startsAt,
    imageUrl: input.imageUrl,
    status: input.status,
    ...(input.price !== undefined ? { priceCents: toCents(input.price) } : {}),
  };

  if (input.totalSeats !== undefined) {
    const sold = ticketsSold(event);
    if (input.totalSeats < sold) {
      throw new BusinessRuleError(
        'CAPACITY_BELOW_SOLD',
        `${sold} tickets are already sold, so capacity cannot be lower than ${sold}.`,
      );
    }
    data.totalSeats = input.totalSeats;
    data.seatsAvailable = input.totalSeats - sold;
  }

  const updated = await ctx.db.event.update({ where: { id: eventId }, data });

  const timeChanged = input.startsAt !== undefined && input.startsAt.getTime() !== event.startsAt.getTime();
  const venueChanged = input.venue !== undefined && input.venue !== event.venue;
  if (timeChanged || venueChanged) {
    const holders = await ctx.db.booking.findMany({ where: { eventId, status: 'CONFIRMED' }, select: { userId: true } });
    const changes = [
      timeChanged ? `now starts ${shortDate(updated.startsAt)}` : null,
      venueChanged ? `has moved to ${updated.venue}` : null,
    ].filter(Boolean);
    await notifyMany(ctx, holders.map((h) => h.userId), {
      type: 'EVENT_UPDATED',
      title: 'Event information updated',
      body: `${updated.name} ${changes.join(' and ')}. Your tickets are still valid.`,
      link: `/events/${updated.id}`,
    });
  }
  const stats = await loadReviewStats(ctx.db, [eventId]);
  return {
    before: { startsAt: event.startsAt, venue: event.venue },
    after: toEventDto(updated, ctx.clock.now(), stats.get(eventId)),
  };
}

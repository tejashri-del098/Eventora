import { Prisma } from '@prisma/client';
import type { AppContext } from '../../context.js';
import { BusinessRuleError } from '../../lib/errors.js';
import { generateTicketCode } from '../../lib/ticketCode.js';
import { findEventOrThrow } from '../events/findEvent.js';
import { hasStarted } from '../events/mapper.js';
import { notify, shortDate } from '../notifications/notify.js';
import { toBookingDto, type BookingDto } from './mapper.js';

const MAX_CODE_ATTEMPTS = 5;

function notEnoughSeats(available: number) {
  return new BusinessRuleError(
    'NOT_ENOUGH_SEATS',
    available <= 0
      ? 'This event is sold out.'
      : `Only ${available} seat${available === 1 ? '' : 's'} left — choose ${available} or fewer.`,
  );
}

const isUniqueViolation = (err: unknown) =>
  err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002';

/**
 * Books tickets for a user.
 *
 * Seats are decremented with a single conditional UPDATE
 * (`... WHERE seatsAvailable >= tickets`) inside a transaction, so two people
 * racing for the last seats can never oversell the event.
 */
export async function bookTickets(
  ctx: AppContext,
  input: { userId: string; eventId: string; tickets: number },
): Promise<BookingDto> {
  const now = ctx.clock.now();
  const event = await findEventOrThrow(ctx, input.eventId);

  if (event.status !== 'PUBLISHED') {
    throw new BusinessRuleError('EVENT_NOT_BOOKABLE', 'This event is not open for booking.');
  }
  if (hasStarted(event, now)) {
    throw new BusinessRuleError('EVENT_STARTED', 'This event has already started, so it can no longer be booked.');
  }
  if (input.tickets > event.seatsAvailable) throw notEnoughSeats(event.seatsAvailable);

  for (let attempt = 1; ; attempt++) {
    try {
      const booking = await ctx.db.$transaction(async (tx) => {
        const claimed = await tx.event.updateMany({
          where: { id: event.id, seatsAvailable: { gte: input.tickets } },
          data: { seatsAvailable: { decrement: input.tickets } },
        });
        if (claimed.count === 0) {
          const latest = await tx.event.findUniqueOrThrow({ where: { id: event.id } });
          throw notEnoughSeats(latest.seatsAvailable);
        }
        return tx.booking.create({
          data: {
            ticketCode: generateTicketCode(event.startsAt),
            userId: input.userId,
            eventId: event.id,
            tickets: input.tickets,
            unitPriceCents: event.priceCents,
            totalPriceCents: event.priceCents * input.tickets,
            status: 'CONFIRMED',
            createdAt: now,
          },
          include: { event: true },
        });
      });
      await notify(ctx, input.userId, {
        type: 'BOOKING_CONFIRMED',
        title: 'Booking confirmed',
        body: `Your ${booking.tickets} ticket${booking.tickets > 1 ? 's' : ''} for ${event.name} (${shortDate(event.startsAt)}) ${booking.tickets > 1 ? 'are' : 'is'} ready. Booking ID ${booking.ticketCode}.`,
        link: `/tickets/${booking.id}`,
      });
      return toBookingDto(booking, now);
    } catch (err) {
      // A ticket-code collision rolls the whole transaction back; just try a new code.
      if (isUniqueViolation(err) && attempt < MAX_CODE_ATTEMPTS) continue;
      throw err;
    }
  }
}

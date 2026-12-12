import { z } from 'zod';
import type { AppContext } from '../../context.js';
import { toAttendeeDto, type AttendeeDto } from './attendees.js';

export const checkInSchema = z.object({
  code: z.string().trim().min(1, 'Enter a ticket code.').max(40).transform((s) => s.toUpperCase()),
  eventId: z.string().optional(),
});

export type CheckInResult =
  | 'VALID' // preview only: ticket is good, not yet checked in
  | 'VALID_CHECKED_IN'
  | 'ALREADY_CHECKED_IN'
  | 'CANCELLED'
  | 'NOT_FOUND'
  | 'WRONG_EVENT';

export type CheckInResponse = {
  result: CheckInResult;
  checkedInAt?: string;
  booking?: AttendeeDto & { event: { id: string; name: string; startsAt: string } };
};

/**
 * Looks up a ticket by its code and (unless `preview`) marks it as checked in.
 * Always resolves with a result so the scanner can show every outcome.
 * The check-in itself is a conditional update, so a double scan can't check in twice.
 */
export async function checkIn(
  ctx: AppContext,
  input: { code: string; eventId?: string },
  options: { preview?: boolean } = {},
): Promise<CheckInResponse> {
  const code = input.code.trim().toUpperCase();
  const booking = await ctx.db.booking.findUnique({ where: { ticketCode: code }, include: { user: true, event: true } });
  if (!booking) return { result: 'NOT_FOUND' };

  const details = {
    ...toAttendeeDto(booking),
    event: { id: booking.event.id, name: booking.event.name, startsAt: booking.event.startsAt.toISOString() },
  };

  if (input.eventId && booking.eventId !== input.eventId) return { result: 'WRONG_EVENT', booking: details };
  if (booking.status === 'CANCELLED') return { result: 'CANCELLED', booking: details };
  if (booking.checkedInAt) {
    return { result: 'ALREADY_CHECKED_IN', checkedInAt: booking.checkedInAt.toISOString(), booking: details };
  }
  if (options.preview) return { result: 'VALID', booking: details };

  const now = ctx.clock.now();
  const claimed = await ctx.db.booking.updateMany({ where: { id: booking.id, checkedInAt: null }, data: { checkedInAt: now } });
  if (claimed.count === 0) return checkIn(ctx, input); // someone else just scanned it

  return { result: 'VALID_CHECKED_IN', checkedInAt: now.toISOString(), booking: { ...details, checkedInAt: now.toISOString() } };
}

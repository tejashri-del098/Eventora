import type { Booking, User } from '@prisma/client';
import type { AppContext } from '../../context.js';
import { findEventOrThrow } from '../events/findEvent.js';

export type AttendeeDto = {
  id: string;
  ticketCode: string;
  name: string;
  email: string;
  tickets: number;
  status: string;
  bookedAt: string;
  checkedInAt: string | null;
};

export function toAttendeeDto(b: Booking & { user: User }): AttendeeDto {
  return {
    id: b.id,
    ticketCode: b.ticketCode,
    name: b.user.name,
    email: b.user.email,
    tickets: b.tickets,
    status: b.status,
    bookedAt: b.createdAt.toISOString(),
    checkedInAt: b.checkedInAt?.toISOString() ?? null,
  };
}

/** All bookings for an event with attendee details, newest first. */
export async function listAttendees(ctx: AppContext, eventId: string): Promise<AttendeeDto[]> {
  await findEventOrThrow(ctx, eventId);
  const bookings = await ctx.db.booking.findMany({ where: { eventId }, include: { user: true }, orderBy: { createdAt: 'desc' } });
  return bookings.map(toAttendeeDto);
}

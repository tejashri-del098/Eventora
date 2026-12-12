import type { Booking, Event } from '@prisma/client';
import { fromCents } from '../../lib/money.js';
import { hasStarted, toEventDto, type EventDto, type ReviewStats } from '../events/mapper.js';

export type BookingDto = {
  id: string;
  ticketCode: string;
  tickets: number;
  unitPrice: number;
  totalPrice: number;
  status: 'CONFIRMED' | 'CANCELLED';
  bookedAt: string;
  cancelledAt: string | null;
  checkedInAt: string | null;
  canCancel: boolean;
  event: EventDto;
};

/** A booking can be cancelled while it is confirmed and the event has not started. */
export function canCancel(booking: Pick<Booking, 'status'>, event: Pick<Event, 'startsAt'>, now: Date): boolean {
  return booking.status === 'CONFIRMED' && !hasStarted(event, now);
}

export function toBookingDto(booking: Booking & { event: Event }, now: Date, stats?: ReviewStats): BookingDto {
  return {
    id: booking.id,
    ticketCode: booking.ticketCode,
    tickets: booking.tickets,
    unitPrice: fromCents(booking.unitPriceCents),
    totalPrice: fromCents(booking.totalPriceCents),
    status: booking.status as BookingDto['status'],
    bookedAt: booking.createdAt.toISOString(),
    cancelledAt: booking.cancelledAt?.toISOString() ?? null,
    checkedInAt: booking.checkedInAt?.toISOString() ?? null,
    canCancel: canCancel(booking, booking.event, now),
    event: toEventDto(booking.event, now, stats),
  };
}

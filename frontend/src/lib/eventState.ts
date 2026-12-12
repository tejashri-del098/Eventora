import type { EventItem } from './types';

export type BookingState = {
  bookable: boolean;
  label: 'Book tickets' | 'Sold out' | 'Event started' | 'Unavailable';
  /** Honest scarcity message based on real seat counts, or null. */
  urgency: string | null;
};

/** Low stock means ≤ 10 seats or ≤ 10% of capacity — never invented. */
export function isLowStock(event: Pick<EventItem, 'seatsAvailable' | 'totalSeats'>): boolean {
  return event.seatsAvailable > 0 && (event.seatsAvailable <= 10 || event.seatsAvailable <= event.totalSeats * 0.1);
}

/** Whether an event can be booked right now, and what the Book button should say. */
export function bookingState(event: Pick<EventItem, 'seatsAvailable' | 'totalSeats' | 'startsAt' | 'status'>, now: Date = new Date()): BookingState {
  if (new Date(event.startsAt).getTime() <= now.getTime()) return { bookable: false, label: 'Event started', urgency: null };
  if (event.status !== 'PUBLISHED') return { bookable: false, label: 'Unavailable', urgency: null };
  if (event.seatsAvailable <= 0) return { bookable: false, label: 'Sold out', urgency: null };
  return {
    bookable: true,
    label: 'Book tickets',
    urgency: isLowStock(event) ? `Only ${event.seatsAvailable} left` : null,
  };
}

/** Max tickets selectable in one booking (UI convenience; the API only enforces seat limits). */
export const maxTicketsFor = (event: Pick<EventItem, 'seatsAvailable'>) => Math.max(0, Math.min(event.seatsAvailable, 10));

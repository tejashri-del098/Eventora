import type { Booking } from '../lib/types';

export type BookingTab = 'all' | 'confirmed' | 'completed' | 'cancelled';

/** Confirmed + started = completed (the event happened). */
export function bookingPhase(b: Pick<Booking, 'status' | 'event'>): Exclude<BookingTab, 'all'> {
  if (b.status === 'CANCELLED') return 'cancelled';
  return b.event.hasStarted ? 'completed' : 'confirmed';
}

export const PHASE_LABEL = { confirmed: 'Confirmed', completed: 'Completed', cancelled: 'Cancelled' } as const;
export const PHASE_TONE = { confirmed: 'success', completed: 'neutral', cancelled: 'danger' } as const;

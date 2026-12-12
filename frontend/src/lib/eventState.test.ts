import { makeEvent, NOW } from '../test/utils';
import { bookingState, isLowStock, maxTicketsFor } from './eventState';

describe('bookingState', () => {
  it('is bookable when seats remain and the event is upcoming', () => {
    expect(bookingState(makeEvent(), NOW)).toEqual({ bookable: true, label: 'Book tickets', urgency: null });
  });

  it('is not bookable when sold out', () => {
    expect(bookingState(makeEvent({ seatsAvailable: 0 }), NOW)).toMatchObject({ bookable: false, label: 'Sold out' });
  });

  it('is not bookable once the event has started', () => {
    expect(bookingState(makeEvent({ startsAt: NOW.toISOString() }), NOW)).toMatchObject({ bookable: false, label: 'Event started' });
  });

  it('shows honest urgency only when stock is genuinely low', () => {
    expect(bookingState(makeEvent({ seatsAvailable: 6, totalSeats: 300 }), NOW).urgency).toBe('Only 6 left');
    expect(isLowStock({ seatsAvailable: 25, totalSeats: 300 })).toBe(true); // ≤ 10%
    expect(isLowStock({ seatsAvailable: 40, totalSeats: 300 })).toBe(false);
    expect(isLowStock({ seatsAvailable: 0, totalSeats: 300 })).toBe(false);
  });

  it('caps tickets per booking at 10 or the seats left', () => {
    expect(maxTicketsFor({ seatsAvailable: 3 })).toBe(3);
    expect(maxTicketsFor({ seatsAvailable: 50 })).toBe(10);
  });
});

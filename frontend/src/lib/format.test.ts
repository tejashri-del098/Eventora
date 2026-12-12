import { categoryLabel, countdown, formatEventDate, formatMoney, formatPrice, pluralize, timeAgo } from './format';

describe('format helpers', () => {
  it('formats prices without needless decimals', () => {
    expect(formatPrice(42)).toBe('$42');
    expect(formatPrice(42.5)).toBe('$42.50');
    expect(formatPrice(0)).toBe('Free');
    expect(formatMoney(84)).toBe('$84.00');
  });

  it('shows event dates in the venue time zone (New York), not the viewer’s', () => {
    // 23:00 UTC in June is 7:00 PM in New York (EDT).
    expect(formatEventDate('2026-06-13T23:00:00.000Z')).toBe('Sat, Jun 13 · 7:00 PM');
  });

  it('describes time until an event', () => {
    const now = new Date('2026-06-01T12:00:00Z');
    expect(countdown('2026-06-03T16:00:00Z', now)).toBe('Starts in 2d 4h');
    expect(countdown('2026-06-01T15:12:00Z', now)).toBe('Starts in 3h 12m');
    expect(countdown('2026-05-31T12:00:00Z', now)).toBe('Happening now');
  });

  it('describes how long ago something happened', () => {
    const now = new Date('2026-06-01T12:00:00Z');
    expect(timeAgo('2026-06-01T11:58:00Z', now)).toBe('2 min ago');
    expect(timeAgo('2026-05-31T10:00:00Z', now)).toBe('Yesterday');
  });

  it('pluralises and labels categories', () => {
    expect(pluralize(1, 'ticket')).toBe('1 ticket');
    expect(pluralize(3, 'ticket')).toBe('3 tickets');
    expect(categoryLabel('concert')).toBe('Music');
  });
});

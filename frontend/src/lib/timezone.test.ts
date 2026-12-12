import { addDays, zonedDayKey, zonedTime, zonedToUtc } from './timezone';

describe('venue time zone helpers', () => {
  it('converts New York wall time to UTC across daylight saving', () => {
    expect(zonedToUtc('2026-06-13', '19:00').toISOString()).toBe('2026-06-13T23:00:00.000Z'); // EDT, UTC-4
    expect(zonedToUtc('2026-12-13', '19:00').toISOString()).toBe('2026-12-14T00:00:00.000Z'); // EST, UTC-5
  });

  it('reads the New York calendar day and time of an instant', () => {
    expect(zonedDayKey(new Date('2026-06-14T02:30:00Z'))).toBe('2026-06-13');
    expect(zonedTime(new Date('2026-06-14T02:30:00Z'))).toBe('22:30');
  });

  it('adds days across month ends', () => {
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });
});

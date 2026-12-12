import { dateRangeFor } from './dateRanges';

describe('date presets (New York time)', () => {
  const wednesdayNoonNY = new Date('2026-06-10T16:00:00Z');

  it('"Tonight" runs from now to the end of the day in New York', () => {
    expect(dateRangeFor('tonight', wednesdayNoonNY)).toEqual({ from: '2026-06-10T16:00:00.000Z', to: '2026-06-11T03:59:59.999Z' });
  });

  it('"This weekend" runs from Friday 5 PM to the end of Sunday', () => {
    expect(dateRangeFor('weekend', wednesdayNoonNY)).toEqual({ from: '2026-06-12T21:00:00.000Z', to: '2026-06-15T03:59:59.999Z' });
  });

  it('starts from now when the weekend is already underway', () => {
    const saturday = new Date('2026-06-13T18:00:00Z');
    expect(dateRangeFor('weekend', saturday).from).toBe(saturday.toISOString());
  });

  it('uses whole New York days for custom ranges', () => {
    expect(dateRangeFor('custom', wednesdayNoonNY, { from: '2026-06-14', to: '2026-06-19' })).toEqual({
      from: '2026-06-14T04:00:00.000Z',
      to: '2026-06-20T03:59:59.999Z',
    });
  });

  it('returns no bounds for "any"', () => {
    expect(dateRangeFor('any', wednesdayNoonNY)).toEqual({});
  });
});

import { buildMonthGrid } from './calendarGrid';

describe('buildMonthGrid', () => {
  it('builds 6 Sunday-first weeks for June 2026', () => {
    const grid = buildMonthGrid(2026, 5);
    expect(grid).toHaveLength(42);
    expect(grid[0].key).toBe('2026-05-31'); // June 1, 2026 is a Monday
    expect(grid[1]).toMatchObject({ key: '2026-06-01', inMonth: true });
    expect(grid[0].inMonth).toBe(false);
    expect(grid.filter((c) => c.inMonth)).toHaveLength(30);
  });
});

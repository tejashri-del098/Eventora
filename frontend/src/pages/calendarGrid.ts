/** Pure helpers for the month calendar (Sunday-first weeks, like the Figma). */

export type DayCell = { date: Date; key: string; inMonth: boolean };

export const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** 6 weeks × 7 days covering the month, padded with days from neighbouring months. */
export function buildMonthGrid(year: number, month: number): DayCell[] {
  const first = new Date(year, month, 1);
  const start = new Date(year, month, 1 - first.getDay());
  return Array.from({ length: 42 }, (_, i) => {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    return { date, key: dayKey(date), inMonth: date.getMonth() === month };
  });
}

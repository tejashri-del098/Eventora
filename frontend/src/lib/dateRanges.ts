import { addDays, zonedDayKey, zonedParts, zonedToUtc } from './timezone';

export type DatePreset = 'any' | 'tonight' | 'weekend' | 'month' | 'custom';

/** Last millisecond of a YYYY-MM-DD day in the event time zone. */
const endOfDay = (day: string) => new Date(zonedToUtc(addDays(day, 1), '00:00').getTime() - 1);

/** Converts a date preset to an ISO range, using the venue's time zone (New York). */
export function dateRangeFor(preset: DatePreset, now = new Date(), custom: { from?: string; to?: string } = {}): { from?: string; to?: string } {
  const today = zonedDayKey(now);
  if (preset === 'tonight') return { from: now.toISOString(), to: endOfDay(today).toISOString() };
  if (preset === 'weekend') {
    // Friday 5 PM until the end of Sunday (or from now, if the weekend has started).
    const sunday = addDays(today, (7 - zonedParts(now).weekday) % 7);
    const friday = zonedToUtc(addDays(sunday, -2), '17:00');
    return { from: (now > friday ? now : friday).toISOString(), to: endOfDay(sunday).toISOString() };
  }
  if (preset === 'month') return { from: now.toISOString(), to: endOfDay(addDays(today, 30)).toISOString() };
  if (preset === 'custom') {
    return {
      from: custom.from ? zonedToUtc(custom.from, '00:00').toISOString() : undefined,
      to: custom.to ? endOfDay(custom.to).toISOString() : undefined,
    };
  }
  return {};
}

import { buildIcs, icsEscape } from './ics';

describe('calendar export', () => {
  it('builds a valid VEVENT with UTC times and CRLF line endings', () => {
    const ics = buildIcs({
      uid: 'bk-1',
      title: 'Afterglow: Rooftop Sessions',
      start: new Date('2026-06-13T23:00:00Z'),
      location: 'Elsewhere Rooftop, Brooklyn',
      now: new Date('2026-06-01T00:00:00Z'),
    });
    expect(ics).toContain('BEGIN:VCALENDAR\r\n');
    expect(ics).toContain('DTSTART:20260613T230000Z');
    expect(ics).toContain('DTEND:20260614T020000Z');
    expect(ics).toContain('LOCATION:Elsewhere Rooftop\\, Brooklyn');
    expect(ics).toContain('UID:bk-1@eventora');
  });

  it('escapes special characters', () => {
    expect(icsEscape('a,b;c\\d\ne')).toBe('a\\,b\;c\\\\d\\ne');
  });
});

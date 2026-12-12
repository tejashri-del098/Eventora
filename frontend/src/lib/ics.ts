/** Builds an iCalendar (.ics) file so a booked event can be added to any calendar app. */

const pad = (n: number) => String(n).padStart(2, '0');

/** 2026-06-13T23:00:00Z → 20260613T230000Z */
export function icsDate(date: Date): string {
  return `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`;
}

/** Escapes text per RFC 5545 (backslash, semicolon, comma, newline). */
export function icsEscape(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}

export type IcsInput = {
  uid: string;
  title: string;
  start: Date;
  durationMinutes?: number;
  location: string;
  description?: string;
  now?: Date;
};

export function buildIcs({ uid, title, start, durationMinutes = 180, location, description = '', now = new Date() }: IcsInput): string {
  const end = new Date(start.getTime() + durationMinutes * 60_000);
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Eventora//Tickets//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${uid}@eventora`,
    `DTSTAMP:${icsDate(now)}`,
    `DTSTART:${icsDate(start)}`,
    `DTEND:${icsDate(end)}`,
    `SUMMARY:${icsEscape(title)}`,
    `LOCATION:${icsEscape(location)}`,
    `DESCRIPTION:${icsEscape(description)}`,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}

export function downloadIcs(input: IcsInput, filename: string): void {
  const url = URL.createObjectURL(new Blob([buildIcs(input)], { type: 'text/calendar;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  a.click();
  URL.revokeObjectURL(url);
}

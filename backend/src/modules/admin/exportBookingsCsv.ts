import type { AppContext } from '../../context.js';

const HEADER = ['Ticket Code', 'Event Code', 'Event', 'Attendee', 'Email', 'Tickets', 'Total', 'Status', 'Booked At', 'Checked In At'];

/**
 * Escapes one CSV cell (RFC 4180). Cells that a spreadsheet would treat as a
 * formula (= + - @) get a leading apostrophe to prevent CSV injection.
 */
export function csvCell(value: string | number | null): string {
  let text = value === null ? '' : String(value);
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Bookings (optionally for one event) as CSV text with CRLF line endings. */
export async function exportBookingsCsv(ctx: AppContext, eventId?: string): Promise<string> {
  const bookings = await ctx.db.booking.findMany({
    where: eventId ? { eventId } : {},
    include: { user: true, event: true },
    orderBy: { createdAt: 'asc' },
  });
  const rows = bookings.map((b) => [
    b.ticketCode,
    b.event.code,
    b.event.name,
    b.user.name,
    b.user.email,
    b.tickets,
    (b.totalPriceCents / 100).toFixed(2),
    b.status,
    b.createdAt.toISOString(),
    b.checkedInAt?.toISOString() ?? null,
  ]);
  return [HEADER, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n') + '\r\n';
}

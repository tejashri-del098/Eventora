/** Characters that are easy to read aloud and scan: no 0/O or 1/I confusion. */
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/**
 * Human-friendly ticket code, e.g. `EVT-260613-A7K2`:
 * the event date (UTC, YYMMDD) plus 4 random characters.
 */
export function generateTicketCode(startsAt: Date, random: () => number = Math.random): string {
  const yy = String(startsAt.getUTCFullYear()).slice(-2);
  const mm = String(startsAt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(startsAt.getUTCDate()).padStart(2, '0');
  let suffix = '';
  for (let i = 0; i < 4; i++) suffix += ALPHABET[Math.floor(random() * ALPHABET.length)];
  return `EVT-${yy}${mm}${dd}-${suffix}`;
}

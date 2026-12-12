import { z } from 'zod';

/** Strict: only a whole JSON number ≥ 1 is accepted — no "2" strings, no 2.5. */
export const bookTicketsSchema = z.object({
  tickets: z
    .number({ error: 'Enter how many tickets you want as a whole number.' })
    .int('Tickets must be a whole number.')
    .min(1, 'Book at least 1 ticket.'),
});

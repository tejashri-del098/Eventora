import { describe, expect, it } from 'vitest';
import { generateTicketCode } from '../../src/lib/ticketCode.js';

describe('generateTicketCode', () => {
  it('formats codes as EVT-YYMMDD-XXXX using the event date (UTC)', () => {
    const code = generateTicketCode(new Date('2026-06-13T23:00:00Z'));
    expect(code).toMatch(/^EVT-260613-[A-HJ-NP-Z2-9]{4}$/);
  });

  it('avoids ambiguous characters (0, O, 1, I)', () => {
    for (let i = 0; i < 200; i++) {
      expect(generateTicketCode(new Date('2026-01-01T00:00:00Z')).slice(-4)).not.toMatch(/[01OI]/);
    }
  });

  it('is deterministic for a given random source', () => {
    const always = () => 0;
    expect(generateTicketCode(new Date('2026-12-31T10:00:00Z'), always)).toBe('EVT-261231-AAAA');
  });
});

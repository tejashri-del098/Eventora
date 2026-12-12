import { describe, expect, it } from 'vitest';
import { fromCents, toCents } from '../../src/lib/money.js';

describe('money helpers', () => {
  it('converts decimals to integer cents, rounding to the nearest cent', () => {
    expect(toCents(42.5)).toBe(4250);
    expect(toCents(19.999)).toBe(2000);
    expect(toCents(0)).toBe(0);
  });

  it('converts cents back to decimals', () => {
    expect(fromCents(4250)).toBe(42.5);
    expect(fromCents(99)).toBe(0.99);
  });
});

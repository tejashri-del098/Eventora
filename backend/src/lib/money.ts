/** Converts a decimal amount (e.g. 42.5) to integer cents (4250). */
export function toCents(amount: number): number {
  return Math.round(amount * 100);
}

/** Converts integer cents (4250) back to a decimal amount (42.5). */
export function fromCents(cents: number): number {
  return cents / 100;
}

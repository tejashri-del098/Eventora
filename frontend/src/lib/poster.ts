/**
 * Deterministic "generative poster" parameters for events without an image.
 * The same event code always produces the same artwork.
 */
const HUES = ['#8B5CF6', '#EC4899', '#F59E0B', '#22D3EE', '#6366F1', '#34D399', '#FB7185', '#F97316'];
const SKIES = [
  ['#1E1B4B', '#0B0A23'],
  ['#2E1065', '#0F0A2A'],
  ['#172554', '#0A0F24'],
  ['#3B0764', '#120626'],
  ['#0C4A6E', '#071526'],
];

/** FNV-1a string hash → unsigned 32-bit integer. */
export function hashString(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Small seeded PRNG (mulberry32). */
export function seeded(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type PosterSpec = {
  accent: string;
  accent2: string;
  sky: [string, string];
  seed: number;
  /** A fresh deterministic random generator for this poster. */
  rng: () => () => number;
};

export function posterFor(code: string): PosterSpec {
  const seed = hashString(code);
  const accent = HUES[seed % HUES.length];
  const accent2 = HUES[(seed >>> 3) % HUES.length] === accent ? HUES[(seed + 3) % HUES.length] : HUES[(seed >>> 3) % HUES.length];
  return { accent, accent2, sky: SKIES[(seed >>> 6) % SKIES.length] as [string, string], seed, rng: () => seeded(seed) };
}

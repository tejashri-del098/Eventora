import { createApp } from '../../src/app.js';
import type { AppContext } from '../../src/context.js';
import { FixedClock } from '../../src/lib/clock.js';
import { testDb } from './testDb.js';

/** Default "now" for tests: 1 June 2026, noon UTC. */
export const TEST_NOW = new Date('2026-06-01T12:00:00.000Z');

export function buildTestApp(options: { now?: Date } = {}) {
  const clock = new FixedClock(options.now ?? TEST_NOW);
  const ctx: AppContext = { db: testDb, clock };
  return { app: createApp(ctx), ctx, clock };
}

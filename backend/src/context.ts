import { PrismaClient } from '@prisma/client';
import { systemClock, type Clock } from './lib/clock.js';

/**
 * Dependencies shared by every use case. Passing them explicitly (instead of
 * importing singletons) keeps use cases easy to test and swap.
 */
export type AppContext = {
  db: PrismaClient;
  clock: Clock;
};

export function createContext(overrides: Partial<AppContext> = {}): AppContext {
  return {
    db: overrides.db ?? new PrismaClient(),
    clock: overrides.clock ?? systemClock,
  };
}

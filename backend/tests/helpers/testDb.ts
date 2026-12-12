import { PrismaClient } from '@prisma/client';

/** Single Prisma client pointing at the SQLite test database (DATABASE_URL set in vitest.config). */
export const testDb = new PrismaClient();

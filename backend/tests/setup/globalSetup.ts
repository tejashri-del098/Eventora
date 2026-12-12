import { execSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/**
 * Builds a brand-new SQLite test database once per run: the throwaway
 * prisma/test.db file is deleted and the current schema is pushed into it.
 * The development database (dev.db) is never touched.
 */
export default function setup(): void {
  const prismaDir = fileURLToPath(new URL('../../prisma/', import.meta.url));
  for (const suffix of ['', '-journal']) rmSync(`${prismaDir}test.db${suffix}`, { force: true });

  execSync('npx prisma db push --skip-generate', {
    env: { ...process.env, DATABASE_URL: 'file:./test.db', PRISMA_HIDE_UPDATE_MESSAGE: '1', CHECKPOINT_DISABLE: '1' },
    stdio: 'ignore',
  });
}

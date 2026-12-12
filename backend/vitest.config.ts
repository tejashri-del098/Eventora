import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    // Every test file shares one SQLite test database, so run files one at a time.
    fileParallelism: false,
    globalSetup: ['./tests/setup/globalSetup.ts'],
    setupFiles: ['./tests/setup/perTest.ts'],
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: 'file:./test.db',
      JWT_SECRET: 'test-secret',
    },
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['src/server.ts'],
      reporter: ['text', 'text-summary', 'html', 'json-summary'],
    },
  },
});

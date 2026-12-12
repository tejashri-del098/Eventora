import 'dotenv/config';

/** Centralised, typed access to environment configuration. */
export const env = {
  // API_PORT (not PORT) so tools that inject PORT for the frontend dev server do not clash.
  port: Number(process.env.API_PORT ?? 4000),
  jwtSecret: process.env.JWT_SECRET ?? 'dev-only-secret-change-me',
  jwtExpiresIn: '7d' as const,
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
};

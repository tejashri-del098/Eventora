import jwt from 'jsonwebtoken';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { authHeader, makeUser } from '../helpers/factories.js';
import { buildTestApp } from '../helpers/testApp.js';
import { testDb } from '../helpers/testDb.js';

describe('JWT guard (GET /api/auth/me)', () => {
  it('returns 401 without an Authorization header', async () => {
    const { app } = buildTestApp();
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('returns 401 for a malformed header', async () => {
    const { app } = buildTestApp();
    const res = await request(app).get('/api/auth/me').set('Authorization', 'Token abc');
    expect(res.status).toBe(401);
  });

  it('returns 401 for a token signed with another secret', async () => {
    const user = await makeUser();
    const forged = jwt.sign({ role: 'ADMIN' }, 'not-the-secret', { subject: user.id });
    const { app } = buildTestApp();
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${forged}`);
    expect(res.status).toBe(401);
  });

  it('returns 401 for an expired token', async () => {
    const user = await makeUser();
    const expired = jwt.sign({ role: 'USER', exp: Math.floor(Date.now() / 1000) - 60 }, 'test-secret', { subject: user.id });
    const { app } = buildTestApp();
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${expired}`);
    expect(res.status).toBe(401);
  });

  it('returns 401 when the user no longer exists', async () => {
    const user = await makeUser();
    const header = authHeader(user);
    await testDb.user.delete({ where: { id: user.id } });
    const { app } = buildTestApp();
    const res = await request(app).get('/api/auth/me').set(header);
    expect(res.status).toBe(401);
  });

  it('returns the current user for a valid token', async () => {
    const user = await makeUser({ name: 'Alex Morgan' });
    const { app } = buildTestApp();
    const res = await request(app).get('/api/auth/me').set(authHeader(user));
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ id: user.id, name: 'Alex Morgan', email: user.email, role: 'USER' });
  });

  it('uses the role stored in the database, not the one in the token', async () => {
    const user = await makeUser();
    const tokenClaimingAdmin = jwt.sign({ role: 'ADMIN' }, 'test-secret', { subject: user.id });
    const { app } = buildTestApp();
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${tokenClaimingAdmin}`);
    expect(res.body.role).toBe('USER');
  });
});

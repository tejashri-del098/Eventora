import jwt from 'jsonwebtoken';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { DEFAULT_PASSWORD, makeUser } from '../helpers/factories.js';
import { buildTestApp } from '../helpers/testApp.js';

describe('POST /api/auth/login', () => {
  it('returns a token and the user for correct credentials', async () => {
    const user = await makeUser({ email: 'maya@example.com' });
    const { app } = buildTestApp();
    const res = await request(app).post('/api/auth/login').send({ email: 'Maya@example.com', password: DEFAULT_PASSWORD });

    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({ id: user.id, email: 'maya@example.com', role: 'USER' });
    const payload = jwt.verify(res.body.token, 'test-secret') as jwt.JwtPayload;
    expect(payload.sub).toBe(user.id);
  });

  it('rejects a wrong password with INVALID_CREDENTIALS', async () => {
    await makeUser({ email: 'maya@example.com' });
    const { app } = buildTestApp();
    const res = await request(app).post('/api/auth/login').send({ email: 'maya@example.com', password: 'wrong-password' });
    expect(res.status).toBe(401);
    expect(res.body.error).toEqual({ code: 'INVALID_CREDENTIALS', message: 'Email or password is incorrect.' });
  });

  it('gives an unknown email the exact same error (no account enumeration)', async () => {
    const { app } = buildTestApp();
    const res = await request(app).post('/api/auth/login').send({ email: 'ghost@example.com', password: 'whatever123' });
    expect(res.status).toBe(401);
    expect(res.body.error).toEqual({ code: 'INVALID_CREDENTIALS', message: 'Email or password is incorrect.' });
  });

  it('validates the request body', async () => {
    const { app } = buildTestApp();
    const res = await request(app).post('/api/auth/login').send({ email: 'not-an-email' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});

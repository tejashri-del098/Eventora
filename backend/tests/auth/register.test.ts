import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { makeUser } from '../helpers/factories.js';
import { buildTestApp } from '../helpers/testApp.js';
import { testDb } from '../helpers/testDb.js';

const valid = { name: 'Alex Morgan', email: 'alex@example.com', password: 'supersecret' };

describe('POST /api/auth/register', () => {
  it('creates a USER account and returns a token', async () => {
    const { app } = buildTestApp();
    const res = await request(app).post('/api/auth/register').send(valid);

    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toMatchObject({ name: 'Alex Morgan', email: 'alex@example.com', role: 'USER' });
    expect(res.body.user).not.toHaveProperty('passwordHash');
  });

  it('stores a bcrypt hash, never the plain password', async () => {
    const { app } = buildTestApp();
    await request(app).post('/api/auth/register').send(valid);
    const user = await testDb.user.findUniqueOrThrow({ where: { email: 'alex@example.com' } });
    expect(user.passwordHash).not.toBe(valid.password);
    expect(user.passwordHash).toMatch(/^\$2[aby]\$/);
  });

  it('normalises the email to trimmed lowercase', async () => {
    const { app } = buildTestApp();
    const res = await request(app).post('/api/auth/register').send({ ...valid, email: '  Alex@Example.COM ' });
    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe('alex@example.com');
  });

  it('rejects a duplicate email regardless of case with 409 EMAIL_TAKEN', async () => {
    await makeUser({ email: 'alex@example.com' });
    const { app } = buildTestApp();
    const res = await request(app).post('/api/auth/register').send({ ...valid, email: 'ALEX@example.com' });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EMAIL_TAKEN');
  });

  it.each([
    ['missing name', { ...valid, name: '' }, 'name'],
    ['invalid email', { ...valid, email: 'alex@example' }, 'email'],
    ['short password', { ...valid, password: 'short' }, 'password'],
  ])('rejects %s with VALIDATION_ERROR', async (_label, body, field) => {
    const { app } = buildTestApp();
    const res = await request(app).post('/api/auth/register').send(body);
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details.map((d: { path: string }) => d.path)).toContain(field);
  });

  it('ignores any attempt to self-assign the ADMIN role', async () => {
    const { app } = buildTestApp();
    const res = await request(app).post('/api/auth/register').send({ ...valid, role: 'ADMIN' });
    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('USER');
  });
});

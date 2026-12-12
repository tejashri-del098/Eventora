import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { authHeader, makeAdmin, makeEvent, makeUser } from '../helpers/factories.js';
import { buildTestApp } from '../helpers/testApp.js';

const payload = {
  code: 'aftg-0613',
  name: 'Afterglow: Rooftop Sessions',
  description: 'An open-air evening of house, disco, and skyline views.',
  venue: 'Elsewhere Rooftop',
  city: 'Brooklyn',
  category: 'concert',
  startsAt: '2026-06-13T23:00:00.000Z',
  price: 42.5,
  seats: 300,
};

describe('POST /api/events', () => {
  it('lets an admin create an event with all required fields', async () => {
    const admin = await makeAdmin();
    const { app } = buildTestApp();
    const res = await request(app).post('/api/events').set(authHeader(admin)).send(payload);

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: expect.any(String),
      code: 'AFTG-0613',
      name: payload.name,
      venue: payload.venue,
      category: 'concert',
      startsAt: payload.startsAt,
      price: 42.5,
      totalSeats: 300,
      seatsAvailable: 300,
      ticketsSold: 0,
      status: 'PUBLISHED',
      isSoldOut: false,
      hasStarted: false,
    });
  });

  it('forbids normal users with 403', async () => {
    const user = await makeUser();
    const { app } = buildTestApp();
    const res = await request(app).post('/api/events').set(authHeader(user)).send(payload);
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('requires authentication', async () => {
    const { app } = buildTestApp();
    const res = await request(app).post('/api/events').send(payload);
    expect(res.status).toBe(401);
  });

  it('rejects a duplicate event code (case-insensitive) with a clear error', async () => {
    const admin = await makeAdmin();
    await makeEvent({ code: 'AFTG-0613' });
    const { app } = buildTestApp();
    const res = await request(app).post('/api/events').set(authHeader(admin)).send(payload);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('DUPLICATE_EVENT_CODE');
    expect(res.body.error.message).toContain('AFTG-0613');
  });

  it.each([
    ['missing name', { name: undefined }],
    ['unknown category', { category: 'karaoke-battle' }],
    ['negative price', { price: -1 }],
    ['zero seats', { seats: 0 }],
    ['fractional seats', { seats: 1.5 }],
    ['invalid date', { startsAt: 'next friday' }],
    ['bad code characters', { code: 'has spaces!' }],
  ])('rejects %s with VALIDATION_ERROR', async (_label, override) => {
    const admin = await makeAdmin();
    const { app } = buildTestApp();
    const res = await request(app).post('/api/events').set(authHeader(admin)).send({ ...payload, ...override });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});

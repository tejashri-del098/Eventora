import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { authHeader, makeAdmin, makeEvent, makeUser } from '../helpers/factories.js';
import { buildTestApp } from '../helpers/testApp.js';
import { testDb } from '../helpers/testDb.js';

describe('POST /api/events/:id/add-seats', () => {
  it('increases seats available and total capacity', async () => {
    const admin = await makeAdmin();
    const event = await makeEvent({ totalSeats: 300, seatsAvailable: 24 });
    const { app } = buildTestApp();
    const res = await request(app).post(`/api/events/${event.id}/add-seats`).set(authHeader(admin)).send({ seats: 50 });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ totalSeats: 350, seatsAvailable: 74, ticketsSold: 276 });
  });

  it.each([0, -5, 2.5, '10', null])('rejects seats=%s and leaves the event unchanged', async (seats) => {
    const admin = await makeAdmin();
    const event = await makeEvent({ totalSeats: 100, seatsAvailable: 100 });
    const { app } = buildTestApp();
    const res = await request(app).post(`/api/events/${event.id}/add-seats`).set(authHeader(admin)).send({ seats });

    expect(res.status).toBe(400);
    const after = await testDb.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(after.seatsAvailable).toBe(100);
    expect(after.totalSeats).toBe(100);
  });

  it('forbids normal users', async () => {
    const user = await makeUser();
    const event = await makeEvent();
    const { app } = buildTestApp();
    const res = await request(app).post(`/api/events/${event.id}/add-seats`).set(authHeader(user)).send({ seats: 5 });
    expect(res.status).toBe(403);
  });

  it('returns 404 for an unknown event', async () => {
    const admin = await makeAdmin();
    const { app } = buildTestApp();
    const res = await request(app).post('/api/events/missing/add-seats').set(authHeader(admin)).send({ seats: 5 });
    expect(res.status).toBe(404);
  });
});

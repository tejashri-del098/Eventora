import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { authHeader, makeAdmin, makeEvent, makeUser } from '../helpers/factories.js';
import { buildTestApp } from '../helpers/testApp.js';

describe('PUT /api/events/:id', () => {
  it('lets an admin update details partially', async () => {
    const admin = await makeAdmin();
    const event = await makeEvent({ name: 'Old name', priceCents: 1000 });
    const { app } = buildTestApp();
    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set(authHeader(admin))
      .send({ name: 'New name', price: 15.5 });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ name: 'New name', price: 15.5, venue: event.venue });
  });

  it('rejects changing the code to one used by another event', async () => {
    const admin = await makeAdmin();
    await makeEvent({ code: 'TAKEN-1' });
    const event = await makeEvent({ code: 'MINE-1' });
    const { app } = buildTestApp();
    const res = await request(app).put(`/api/events/${event.id}`).set(authHeader(admin)).send({ code: 'taken-1' });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('DUPLICATE_EVENT_CODE');
  });

  it('allows re-sending the event’s own code', async () => {
    const admin = await makeAdmin();
    const event = await makeEvent({ code: 'MINE-1' });
    const { app } = buildTestApp();
    const res = await request(app).put(`/api/events/${event.id}`).set(authHeader(admin)).send({ code: 'MINE-1', name: 'Renamed' });
    expect(res.status).toBe(200);
  });

  it('recomputes seats available when total seats change', async () => {
    const admin = await makeAdmin();
    const event = await makeEvent({ totalSeats: 100, seatsAvailable: 60 }); // 40 sold
    const { app } = buildTestApp();
    const res = await request(app).put(`/api/events/${event.id}`).set(authHeader(admin)).send({ totalSeats: 150 });
    expect(res.body).toMatchObject({ totalSeats: 150, seatsAvailable: 110, ticketsSold: 40 });
  });

  it('refuses to lower capacity below tickets already sold', async () => {
    const admin = await makeAdmin();
    const event = await makeEvent({ totalSeats: 100, seatsAvailable: 60 });
    const { app } = buildTestApp();
    const res = await request(app).put(`/api/events/${event.id}`).set(authHeader(admin)).send({ totalSeats: 30 });
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('CAPACITY_BELOW_SOLD');
  });

  it('forbids normal users', async () => {
    const user = await makeUser();
    const event = await makeEvent();
    const { app } = buildTestApp();
    const res = await request(app).put(`/api/events/${event.id}`).set(authHeader(user)).send({ name: 'Hacked' });
    expect(res.status).toBe(403);
  });

  it('returns 404 for an unknown event', async () => {
    const admin = await makeAdmin();
    const { app } = buildTestApp();
    const res = await request(app).put('/api/events/missing').set(authHeader(admin)).send({ name: 'x' });
    expect(res.status).toBe(404);
  });

  it('validates field values', async () => {
    const admin = await makeAdmin();
    const event = await makeEvent();
    const { app } = buildTestApp();
    const res = await request(app).put(`/api/events/${event.id}`).set(authHeader(admin)).send({ price: 'free' });
    expect(res.status).toBe(400);
  });
});

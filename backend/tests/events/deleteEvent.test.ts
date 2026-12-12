import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { authHeader, daysFromNow, makeAdmin, makeBooking, makeEvent, makeUser } from '../helpers/factories.js';
import { buildTestApp } from '../helpers/testApp.js';
import { testDb } from '../helpers/testDb.js';

describe('DELETE /api/events/:id', () => {
  it('lets an admin delete an event', async () => {
    const admin = await makeAdmin();
    const event = await makeEvent();
    const { app } = buildTestApp();

    const res = await request(app).delete(`/api/events/${event.id}`).set(authHeader(admin));
    expect(res.status).toBe(204);
    expect(await testDb.event.findUnique({ where: { id: event.id } })).toBeNull();
  });

  it('refuses while customers still hold tickets for the upcoming event', async () => {
    const admin = await makeAdmin();
    const event = await makeEvent();
    await makeBooking(await makeUser(), event, { tickets: 2 });
    const { app } = buildTestApp();

    const res = await request(app).delete(`/api/events/${event.id}`).set(authHeader(admin));
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EVENT_HAS_BOOKINGS');
  });

  it('deletes events whose bookings are all cancelled or already in the past', async () => {
    const admin = await makeAdmin();
    const cancelledOnly = await makeEvent();
    await makeBooking(await makeUser(), cancelledOnly, { status: 'CANCELLED' });
    const past = await makeEvent({ startsAt: daysFromNow(-3) });
    await makeBooking(await makeUser(), past);
    const { app } = buildTestApp();

    expect((await request(app).delete(`/api/events/${cancelledOnly.id}`).set(authHeader(admin))).status).toBe(204);
    expect((await request(app).delete(`/api/events/${past.id}`).set(authHeader(admin))).status).toBe(204);
    expect(await testDb.booking.count()).toBe(0);
  });

  it('forbids normal users', async () => {
    const user = await makeUser();
    const event = await makeEvent();
    const { app } = buildTestApp();
    expect((await request(app).delete(`/api/events/${event.id}`).set(authHeader(user))).status).toBe(403);
  });

  it('returns 404 for an unknown event', async () => {
    const admin = await makeAdmin();
    const { app } = buildTestApp();
    expect((await request(app).delete('/api/events/missing').set(authHeader(admin))).status).toBe(404);
  });
});

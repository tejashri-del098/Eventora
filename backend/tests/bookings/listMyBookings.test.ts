import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { authHeader, daysFromNow, makeBooking, makeEvent, makeUser } from '../helpers/factories.js';
import { buildTestApp } from '../helpers/testApp.js';

describe('GET /api/bookings/me', () => {
  it('lists only my bookings, newest first, with event details', async () => {
    const me = await makeUser();
    const other = await makeUser();
    const event = await makeEvent({ name: 'Afterglow' });
    const older = await makeBooking(me, event, { createdAt: daysFromNow(-2) });
    const newer = await makeBooking(me, event, { createdAt: daysFromNow(-1) });
    await makeBooking(other, event);
    const { app } = buildTestApp();

    const res = await request(app).get('/api/bookings/me').set(authHeader(me));

    expect(res.status).toBe(200);
    expect(res.body.map((b: { id: string }) => b.id)).toEqual([newer.id, older.id]);
    expect(res.body[0].event).toMatchObject({ id: event.id, name: 'Afterglow' });
  });

  it('marks which bookings can still be cancelled', async () => {
    const me = await makeUser();
    const upcoming = await makeEvent();
    const past = await makeEvent({ startsAt: daysFromNow(-1) });
    const active = await makeBooking(me, upcoming);
    const cancelled = await makeBooking(me, upcoming, { status: 'CANCELLED' });
    const attended = await makeBooking(me, past);
    const { app } = buildTestApp();

    const res = await request(app).get('/api/bookings/me').set(authHeader(me));
    const canCancel = Object.fromEntries(res.body.map((b: { id: string; canCancel: boolean }) => [b.id, b.canCancel]));

    expect(canCancel).toEqual({ [active.id]: true, [cancelled.id]: false, [attended.id]: false });
  });

  it('returns an empty list for a new user', async () => {
    const me = await makeUser();
    const { app } = buildTestApp();
    const res = await request(app).get('/api/bookings/me').set(authHeader(me));
    expect(res.body).toEqual([]);
  });

  it('requires authentication', async () => {
    const { app } = buildTestApp();
    expect((await request(app).get('/api/bookings/me')).status).toBe(401);
  });
});

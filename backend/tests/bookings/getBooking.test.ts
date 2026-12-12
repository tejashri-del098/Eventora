import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { authHeader, makeAdmin, makeBooking, makeEvent, makeUser } from '../helpers/factories.js';
import { buildTestApp } from '../helpers/testApp.js';

describe('GET /api/bookings/:id', () => {
  it('returns the booking to its owner', async () => {
    const me = await makeUser();
    const booking = await makeBooking(me, await makeEvent(), { tickets: 2 });
    const { app } = buildTestApp();
    const res = await request(app).get(`/api/bookings/${booking.id}`).set(authHeader(me));
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: booking.id, ticketCode: booking.ticketCode, tickets: 2 });
  });

  it('hides other people’s bookings behind a 404', async () => {
    const booking = await makeBooking(await makeUser(), await makeEvent());
    const stranger = await makeUser();
    const { app } = buildTestApp();
    expect((await request(app).get(`/api/bookings/${booking.id}`).set(authHeader(stranger))).status).toBe(404);
  });

  it('lets admins see any booking', async () => {
    const booking = await makeBooking(await makeUser(), await makeEvent());
    const admin = await makeAdmin();
    const { app } = buildTestApp();
    expect((await request(app).get(`/api/bookings/${booking.id}`).set(authHeader(admin))).status).toBe(200);
  });
});

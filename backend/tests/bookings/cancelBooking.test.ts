import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { authHeader, makeBooking, makeEvent, makeUser } from '../helpers/factories.js';
import { buildTestApp, TEST_NOW } from '../helpers/testApp.js';
import { testDb } from '../helpers/testDb.js';

const seatsOf = async (id: string) => (await testDb.event.findUniqueOrThrow({ where: { id } })).seatsAvailable;

describe('POST /api/bookings/:id/cancel', () => {
  it('cancels my booking and returns the tickets to the event', async () => {
    const me = await makeUser();
    const event = await makeEvent({ totalSeats: 10 });
    const booking = await makeBooking(me, event, { tickets: 3 });
    expect(await seatsOf(event.id)).toBe(7);
    const { app } = buildTestApp();

    const res = await request(app).post(`/api/bookings/${booking.id}/cancel`).set(authHeader(me));

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: 'CANCELLED', cancelledAt: TEST_NOW.toISOString(), canCancel: false });
    expect(await seatsOf(event.id)).toBe(10);
  });

  it('only lets the person who booked cancel', async () => {
    const event = await makeEvent({ totalSeats: 10 });
    const booking = await makeBooking(await makeUser(), event, { tickets: 2 });
    const stranger = await makeUser();
    const { app } = buildTestApp();

    const res = await request(app).post(`/api/bookings/${booking.id}/cancel`).set(authHeader(stranger));

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('NOT_BOOKING_OWNER');
    expect(await seatsOf(event.id)).toBe(8);
  });

  it('cannot cancel the same booking twice', async () => {
    const me = await makeUser();
    const event = await makeEvent({ totalSeats: 10 });
    const booking = await makeBooking(me, event, { tickets: 2 });
    const { app } = buildTestApp();

    await request(app).post(`/api/bookings/${booking.id}/cancel`).set(authHeader(me));
    const second = await request(app).post(`/api/bookings/${booking.id}/cancel`).set(authHeader(me));

    expect(second.status).toBe(409);
    expect(second.body.error.code).toBe('BOOKING_ALREADY_CANCELLED');
    expect(await seatsOf(event.id)).toBe(10);
  });

  it('cannot cancel once the event has started', async () => {
    const me = await makeUser();
    const event = await makeEvent({ totalSeats: 10 });
    const booking = await makeBooking(me, event);
    const { app, clock } = buildTestApp();
    clock.set(event.startsAt);

    const res = await request(app).post(`/api/bookings/${booking.id}/cancel`).set(authHeader(me));

    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('EVENT_STARTED');
    expect(await seatsOf(event.id)).toBe(9);
  });

  it('returns 404 for an unknown booking', async () => {
    const me = await makeUser();
    const { app } = buildTestApp();
    expect((await request(app).post('/api/bookings/missing/cancel').set(authHeader(me))).status).toBe(404);
  });

  it('two simultaneous cancels only restore seats once', async () => {
    const me = await makeUser();
    const event = await makeEvent({ totalSeats: 10 });
    const booking = await makeBooking(me, event, { tickets: 4 });
    const { app } = buildTestApp();

    const results = await Promise.all([1, 2].map(() => request(app).post(`/api/bookings/${booking.id}/cancel`).set(authHeader(me))));

    expect(results.map((r) => r.status).sort()).toEqual([200, 409]);
    expect(await seatsOf(event.id)).toBe(10);
  });
});

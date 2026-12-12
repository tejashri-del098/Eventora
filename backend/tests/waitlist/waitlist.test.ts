import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { authHeader, makeAdmin, makeBooking, makeEvent, makeUser } from '../helpers/factories.js';
import { buildTestApp } from '../helpers/testApp.js';
import { testDb } from '../helpers/testDb.js';

const waitlistAlerts = (userId: string) => testDb.notification.count({ where: { userId, type: 'WAITLIST_SEATS' } });

describe('smart waitlist', () => {
  it('only allows joining when the event is sold out', async () => {
    const me = await makeUser();
    const event = await makeEvent({ totalSeats: 10 });
    const { app } = buildTestApp();
    const res = await request(app).post(`/api/events/${event.id}/waitlist`).set(authHeader(me));
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('NOT_SOLD_OUT');
  });

  it('gives people their place in line', async () => {
    const [alex, maya] = [await makeUser(), await makeUser()];
    const event = await makeEvent({ totalSeats: 10, seatsAvailable: 0 });
    const { app } = buildTestApp();

    const first = await request(app).post(`/api/events/${event.id}/waitlist`).set(authHeader(alex));
    const second = await request(app).post(`/api/events/${event.id}/waitlist`).set(authHeader(maya));
    const detail = await request(app).get(`/api/events/${event.id}`).set(authHeader(alex));

    expect(first.status).toBe(201);
    expect(first.body).toEqual({ position: 1 });
    expect(second.body).toEqual({ position: 2 });
    expect(detail.body.onWaitlist).toBe(true);
  });

  it('rejects joining twice', async () => {
    const me = await makeUser();
    const event = await makeEvent({ totalSeats: 10, seatsAvailable: 0 });
    const { app } = buildTestApp();
    await request(app).post(`/api/events/${event.id}/waitlist`).set(authHeader(me));
    const again = await request(app).post(`/api/events/${event.id}/waitlist`).set(authHeader(me));
    expect(again.status).toBe(409);
    expect(again.body.error.code).toBe('ALREADY_ON_WAITLIST');
  });

  it('lets me leave the waitlist and lists my waitlisted events', async () => {
    const me = await makeUser();
    const event = await makeEvent({ totalSeats: 10, seatsAvailable: 0 });
    const { app } = buildTestApp();
    await request(app).post(`/api/events/${event.id}/waitlist`).set(authHeader(me));
    expect((await request(app).get('/api/waitlist/me').set(authHeader(me))).body.map((e: { id: string }) => e.id)).toEqual([event.id]);

    const leave = await request(app).delete(`/api/events/${event.id}/waitlist`).set(authHeader(me));
    expect(leave.status).toBe(204);
    expect((await request(app).get('/api/waitlist/me').set(authHeader(me))).body).toEqual([]);
    expect((await request(app).delete(`/api/events/${event.id}/waitlist`).set(authHeader(me))).status).toBe(404);
  });

  it('alerts everyone waiting, once, when a cancellation frees seats', async () => {
    const holder = await makeUser();
    const [alex, maya] = [await makeUser(), await makeUser()];
    const event = await makeEvent({ totalSeats: 4 });
    const b1 = await makeBooking(holder, event, { tickets: 2 });
    const b2 = await makeBooking(holder, event, { tickets: 2 });
    const { app } = buildTestApp();
    await request(app).post(`/api/events/${event.id}/waitlist`).set(authHeader(alex));
    await request(app).post(`/api/events/${event.id}/waitlist`).set(authHeader(maya));

    await request(app).post(`/api/bookings/${b1.id}/cancel`).set(authHeader(holder));
    await request(app).post(`/api/bookings/${b2.id}/cancel`).set(authHeader(holder));

    expect(await waitlistAlerts(alex.id)).toBe(1);
    expect(await waitlistAlerts(maya.id)).toBe(1);
  });

  it('alerts people waiting when an admin adds seats to a sold-out event', async () => {
    const admin = await makeAdmin();
    const me = await makeUser();
    const event = await makeEvent({ totalSeats: 10, seatsAvailable: 0 });
    const { app } = buildTestApp();
    await request(app).post(`/api/events/${event.id}/waitlist`).set(authHeader(me));

    await request(app).post(`/api/events/${event.id}/add-seats`).set(authHeader(admin)).send({ seats: 20 });

    expect(await waitlistAlerts(me.id)).toBe(1);
  });

  it('returns 404 for an unknown event', async () => {
    const me = await makeUser();
    const { app } = buildTestApp();
    expect((await request(app).post('/api/events/missing/waitlist').set(authHeader(me))).status).toBe(404);
  });
});

import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { authHeader, makeAdmin, makeEvent, makeUser } from '../helpers/factories.js';
import { buildTestApp, TEST_NOW } from '../helpers/testApp.js';
import { testDb } from '../helpers/testDb.js';

const seatsOf = async (id: string) => (await testDb.event.findUniqueOrThrow({ where: { id } })).seatsAvailable;

describe('POST /api/events/:id/book', () => {
  it('books tickets, decreases seats and stores a complete booking record', async () => {
    const user = await makeUser();
    const event = await makeEvent({ totalSeats: 10, priceCents: 4200, startsAt: new Date('2026-06-13T23:00:00Z') });
    const { app } = buildTestApp();

    const res = await request(app).post(`/api/events/${event.id}/book`).set(authHeader(user)).send({ tickets: 2 });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      tickets: 2,
      unitPrice: 42,
      totalPrice: 84,
      status: 'CONFIRMED',
      bookedAt: TEST_NOW.toISOString(),
      canCancel: true,
      event: { id: event.id, seatsAvailable: 8 },
    });
    expect(res.body.ticketCode).toMatch(/^EVT-260613-[A-Z2-9]{4}$/);
    expect(await seatsOf(event.id)).toBe(8);

    const stored = await testDb.booking.findUniqueOrThrow({ where: { id: res.body.id } });
    expect(stored).toMatchObject({ userId: user.id, eventId: event.id, tickets: 2, totalPriceCents: 8400, status: 'CONFIRMED' });
    expect(stored.createdAt.toISOString()).toBe(TEST_NOW.toISOString());
  });

  it.each([
    ['zero', 0],
    ['negative', -1],
    ['fractional', 2.5],
    ['a numeric string', '2'],
    ['null', null],
    ['missing', undefined],
  ])('rejects %s ticket counts and leaves seats unchanged', async (_label, tickets) => {
    const user = await makeUser();
    const event = await makeEvent({ totalSeats: 10 });
    const { app } = buildTestApp();

    const res = await request(app).post(`/api/events/${event.id}/book`).set(authHeader(user)).send({ tickets });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(await seatsOf(event.id)).toBe(10);
    expect(await testDb.booking.count()).toBe(0);
  });

  it('rejects more tickets than seats available with a clear message', async () => {
    const user = await makeUser();
    const event = await makeEvent({ totalSeats: 10, seatsAvailable: 3 });
    const { app } = buildTestApp();

    const res = await request(app).post(`/api/events/${event.id}/book`).set(authHeader(user)).send({ tickets: 4 });

    expect(res.status).toBe(422);
    expect(res.body.error).toEqual({ code: 'NOT_ENOUGH_SEATS', message: 'Only 3 seats left — choose 3 or fewer.' });
    expect(await seatsOf(event.id)).toBe(3);
  });

  it('uses singular wording when only one seat is left', async () => {
    const user = await makeUser();
    const event = await makeEvent({ totalSeats: 10, seatsAvailable: 1 });
    const { app } = buildTestApp();

    const res = await request(app).post(`/api/events/${event.id}/book`).set(authHeader(user)).send({ tickets: 2 });

    expect(res.body.error.message).toBe('Only 1 seat left — choose 1 or fewer.');
  });

  it('allows booking exactly the remaining seats, which sells the event out', async () => {
    const user = await makeUser();
    const event = await makeEvent({ totalSeats: 10, seatsAvailable: 3 });
    const { app } = buildTestApp();

    const res = await request(app).post(`/api/events/${event.id}/book`).set(authHeader(user)).send({ tickets: 3 });

    expect(res.status).toBe(201);
    expect(res.body.event.isSoldOut).toBe(true);
  });

  it('rejects booking a sold-out event', async () => {
    const user = await makeUser();
    const event = await makeEvent({ totalSeats: 10, seatsAvailable: 0 });
    const { app } = buildTestApp();
    const res = await request(app).post(`/api/events/${event.id}/book`).set(authHeader(user)).send({ tickets: 1 });
    expect(res.status).toBe(422);
    expect(res.body.error).toEqual({ code: 'NOT_ENOUGH_SEATS', message: 'This event is sold out.' });
  });

  it('rejects booking an event that has already started', async () => {
    const user = await makeUser();
    const event = await makeEvent({ startsAt: TEST_NOW, totalSeats: 10 });
    const { app } = buildTestApp();
    const res = await request(app).post(`/api/events/${event.id}/book`).set(authHeader(user)).send({ tickets: 1 });
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('EVENT_STARTED');
    expect(await seatsOf(event.id)).toBe(10);
  });

  it('rejects booking a draft event', async () => {
    const user = await makeUser();
    const event = await makeEvent({ status: 'DRAFT' });
    const { app } = buildTestApp();
    const res = await request(app).post(`/api/events/${event.id}/book`).set(authHeader(user)).send({ tickets: 1 });
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('EVENT_NOT_BOOKABLE');
  });

  it('returns 404 for an unknown event', async () => {
    const user = await makeUser();
    const { app } = buildTestApp();
    const res = await request(app).post('/api/events/missing/book').set(authHeader(user)).send({ tickets: 1 });
    expect(res.status).toBe(404);
  });

  it('requires authentication', async () => {
    const event = await makeEvent();
    const { app } = buildTestApp();
    const res = await request(app).post(`/api/events/${event.id}/book`).send({ tickets: 1 });
    expect(res.status).toBe(401);
  });

  it('never oversells when two people race for the last seats', async () => {
    const [alex, maya] = [await makeUser(), await makeUser()];
    const event = await makeEvent({ totalSeats: 3 });
    const { app } = buildTestApp();

    const results = await Promise.all(
      [alex, maya].map((u) => request(app).post(`/api/events/${event.id}/book`).set(authHeader(u)).send({ tickets: 2 })),
    );

    expect(results.map((r) => r.status).sort()).toEqual([201, 422]);
    expect(await seatsOf(event.id)).toBe(1);
    expect(await testDb.booking.count()).toBe(1);
  });

  it('keeps the price paid even if the admin changes the price later', async () => {
    const user = await makeUser();
    const admin = await makeAdmin();
    const event = await makeEvent({ priceCents: 4200 });
    const { app } = buildTestApp();

    const booking = await request(app).post(`/api/events/${event.id}/book`).set(authHeader(user)).send({ tickets: 2 });
    await request(app).put(`/api/events/${event.id}`).set(authHeader(admin)).send({ price: 99 });
    const mine = await request(app).get('/api/bookings/me').set(authHeader(user));

    expect(mine.body[0]).toMatchObject({ id: booking.body.id, unitPrice: 42, totalPrice: 84 });
    expect(mine.body[0].event.price).toBe(99);
  });
});

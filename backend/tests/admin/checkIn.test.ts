import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { authHeader, makeAdmin, makeBooking, makeEvent, makeUser } from '../helpers/factories.js';
import { buildTestApp, TEST_NOW } from '../helpers/testApp.js';

describe('QR ticket check-in', () => {
  it('checks in a valid ticket once', async () => {
    const admin = await makeAdmin();
    const event = await makeEvent();
    const booking = await makeBooking(await makeUser({ name: 'Alex Morgan' }), event, { tickets: 2 });
    const { app } = buildTestApp();

    const res = await request(app).post('/api/admin/check-in').set(authHeader(admin)).send({ code: booking.ticketCode });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      result: 'VALID_CHECKED_IN',
      checkedInAt: TEST_NOW.toISOString(),
      booking: { name: 'Alex Morgan', tickets: 2, event: { id: event.id } },
    });
  });

  it('flags a ticket that was already checked in, with the original time', async () => {
    const admin = await makeAdmin();
    const booking = await makeBooking(await makeUser(), await makeEvent());
    const { app, clock } = buildTestApp();
    await request(app).post('/api/admin/check-in').set(authHeader(admin)).send({ code: booking.ticketCode });
    clock.advance(5 * 60_000);

    const again = await request(app).post('/api/admin/check-in').set(authHeader(admin)).send({ code: booking.ticketCode });

    expect(again.body).toMatchObject({ result: 'ALREADY_CHECKED_IN', checkedInAt: TEST_NOW.toISOString() });
  });

  it('rejects cancelled tickets, unknown codes and tickets for another event', async () => {
    const admin = await makeAdmin();
    const event = await makeEvent();
    const cancelled = await makeBooking(await makeUser(), event, { status: 'CANCELLED' });
    const other = await makeBooking(await makeUser(), await makeEvent());
    const { app } = buildTestApp();
    const checkIn = (body: object) => request(app).post('/api/admin/check-in').set(authHeader(admin)).send(body);

    expect((await checkIn({ code: cancelled.ticketCode })).body.result).toBe('CANCELLED');
    expect((await checkIn({ code: 'EVT-000000-ZZZZ' })).body.result).toBe('NOT_FOUND');
    expect((await checkIn({ code: other.ticketCode, eventId: event.id })).body.result).toBe('WRONG_EVENT');
  });

  it('accepts lowercase codes with surrounding spaces', async () => {
    const admin = await makeAdmin();
    const booking = await makeBooking(await makeUser(), await makeEvent());
    const { app } = buildTestApp();
    const res = await request(app).post('/api/admin/check-in').set(authHeader(admin)).send({ code: `  ${booking.ticketCode.toLowerCase()} ` });
    expect(res.body.result).toBe('VALID_CHECKED_IN');
  });

  it('previews a ticket without checking it in', async () => {
    const admin = await makeAdmin();
    const booking = await makeBooking(await makeUser(), await makeEvent());
    const { app } = buildTestApp();

    const preview = await request(app).get(`/api/admin/check-in/${booking.ticketCode}`).set(authHeader(admin));
    const checkIn = await request(app).post('/api/admin/check-in').set(authHeader(admin)).send({ code: booking.ticketCode });

    expect(preview.body.result).toBe('VALID');
    expect(checkIn.body.result).toBe('VALID_CHECKED_IN');
  });

  it('is admin only', async () => {
    const user = await makeUser();
    const { app } = buildTestApp();
    expect((await request(app).post('/api/admin/check-in').set(authHeader(user)).send({ code: 'X' })).status).toBe(403);
  });
});

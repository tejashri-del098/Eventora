import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { authHeader, makeAdmin, makeBooking, makeEvent, makeUser } from '../helpers/factories.js';
import { buildTestApp } from '../helpers/testApp.js';

describe('GET /api/admin/events/:id/attendees', () => {
  it('lists bookings for the event with attendee details', async () => {
    const admin = await makeAdmin();
    const alex = await makeUser({ name: 'Alex Morgan', email: 'alex@example.com' });
    const event = await makeEvent();
    const booking = await makeBooking(alex, event, { tickets: 2 });
    await makeBooking(await makeUser(), await makeEvent());
    const { app } = buildTestApp();

    const res = await request(app).get(`/api/admin/events/${event.id}/attendees`).set(authHeader(admin));

    expect(res.status).toBe(200);
    expect(res.body).toEqual([
      expect.objectContaining({ id: booking.id, ticketCode: booking.ticketCode, name: 'Alex Morgan', email: 'alex@example.com', tickets: 2, status: 'CONFIRMED', checkedInAt: null }),
    ]);
  });

  it('returns 404 for unknown events and 403 for users', async () => {
    const admin = await makeAdmin();
    const user = await makeUser();
    const event = await makeEvent();
    const { app } = buildTestApp();
    expect((await request(app).get('/api/admin/events/missing/attendees').set(authHeader(admin))).status).toBe(404);
    expect((await request(app).get(`/api/admin/events/${event.id}/attendees`).set(authHeader(user))).status).toBe(403);
  });
});

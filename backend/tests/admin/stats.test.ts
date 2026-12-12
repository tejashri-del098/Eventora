import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { authHeader, daysFromNow, makeAdmin, makeBooking, makeEvent, makeUser } from '../helpers/factories.js';
import { buildTestApp } from '../helpers/testApp.js';

describe('GET /api/admin/stats', () => {
  it('summarises revenue, tickets, seats and trends from confirmed bookings only', async () => {
    const admin = await makeAdmin();
    const user = await makeUser();
    const gig = await makeEvent({ name: 'Gig', category: 'concert', priceCents: 4000, totalSeats: 100 });
    const talk = await makeEvent({ name: 'Talk', category: 'conference', priceCents: 1000, totalSeats: 50 });
    await makeBooking(user, gig, { tickets: 3, createdAt: daysFromNow(-1) });
    await makeBooking(user, talk, { tickets: 2, createdAt: daysFromNow(-3) });
    await makeBooking(user, gig, { tickets: 5, status: 'CANCELLED', createdAt: daysFromNow(-1) });
    const { app } = buildTestApp();

    const res = await request(app).get('/api/admin/stats').set(authHeader(admin));

    expect(res.status).toBe(200);
    expect(res.body.totals).toEqual({
      revenue: 140,
      ticketsSold: 5,
      seatsRemaining: 145,
      upcomingEvents: 2,
      bookings: 2,
      cancellations: 1,
    });
    expect(res.body.bookingsByDay).toHaveLength(30);
    expect(res.body.bookingsByDay.at(-1).date).toBe('2026-06-01');
    expect(res.body.bookingsByDay.find((d: { date: string }) => d.date === '2026-05-31')).toEqual({ date: '2026-05-31', tickets: 3, revenue: 120 });
    expect(res.body.topEvents[0]).toMatchObject({ name: 'Gig', ticketsSold: 3, revenue: 120, sellThrough: 0.03 });
    expect(res.body.byCategory).toEqual(expect.arrayContaining([{ category: 'concert', ticketsSold: 3 }, { category: 'conference', ticketsSold: 2 }]));
  });

  it('is admin only', async () => {
    const user = await makeUser();
    const { app } = buildTestApp();
    expect((await request(app).get('/api/admin/stats').set(authHeader(user))).status).toBe(403);
  });
});

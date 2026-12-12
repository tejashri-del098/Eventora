import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { authHeader, daysFromNow, makeBooking, makeEvent, makeUser } from '../helpers/factories.js';
import { buildTestApp } from '../helpers/testApp.js';
import { testDb } from '../helpers/testDb.js';

describe('recommendations and trending', () => {
  it('recommends upcoming events in categories I save, skipping booked and sold-out ones', async () => {
    const me = await makeUser();
    const saved1 = await makeEvent({ category: 'concert', name: 'Saved Gig' });
    const saved2 = await makeEvent({ category: 'concert', startsAt: daysFromNow(-5), name: 'Past Gig' });
    const booked = await makeEvent({ category: 'concert', name: 'Booked Gig' });
    await makeEvent({ category: 'concert', name: 'Sold Out Gig', totalSeats: 10, seatsAvailable: 0 });
    await makeEvent({ category: 'concert', name: 'New Gig', startsAt: daysFromNow(3) });
    await makeEvent({ category: 'conference', name: 'Talk', totalSeats: 100, seatsAvailable: 1 });
    await testDb.savedEvent.createMany({ data: [{ userId: me.id, eventId: saved1.id }, { userId: me.id, eventId: saved2.id }] });
    await makeBooking(me, booked);
    const { app } = buildTestApp();

    const res = await request(app).get('/api/events/recommended').set(authHeader(me));

    expect(res.status).toBe(200);
    expect(res.body.reason).toBe('Because you like concert events');
    const names = res.body.events.map((e: { name: string }) => e.name);
    expect(names.slice(0, 2)).toEqual(['New Gig', 'Saved Gig']);
    expect(names).not.toContain('Booked Gig');
    expect(names).not.toContain('Sold Out Gig');
    expect(names).not.toContain('Past Gig');
  });

  it('falls back to popular events for new users', async () => {
    const me = await makeUser();
    await makeEvent({ name: 'Quiet', totalSeats: 100, seatsAvailable: 95 });
    await makeEvent({ name: 'Busy', totalSeats: 100, seatsAvailable: 10 });
    const { app } = buildTestApp();

    const res = await request(app).get('/api/events/recommended').set(authHeader(me));

    expect(res.body.reason).toBe('Popular right now');
    expect(res.body.events.map((e: { name: string }) => e.name)).toEqual(['Busy', 'Quiet']);
  });

  it('lists trending upcoming events by tickets sold', async () => {
    const me = await makeUser();
    await makeEvent({ name: 'Mid', totalSeats: 100, seatsAvailable: 50 });
    await makeEvent({ name: 'Top', totalSeats: 100, seatsAvailable: 5 });
    await makeEvent({ name: 'Over', totalSeats: 100, seatsAvailable: 0, startsAt: daysFromNow(-1) });
    const { app } = buildTestApp();

    const res = await request(app).get('/api/events/trending').set(authHeader(me));

    expect(res.body.map((e: { name: string }) => e.name)).toEqual(['Top', 'Mid']);
  });
});

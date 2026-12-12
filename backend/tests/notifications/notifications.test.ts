import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { authHeader, daysFromNow, makeAdmin, makeBooking, makeEvent, makeUser } from '../helpers/factories.js';
import { buildTestApp, TEST_NOW } from '../helpers/testApp.js';
import { testDb } from '../helpers/testDb.js';

const HOUR = 60 * 60 * 1000;
const typesFor = async (userId: string) =>
  (await testDb.notification.findMany({ where: { userId }, orderBy: { createdAt: 'asc' } })).map((n) => n.type);

describe('notification center', () => {
  it('notifies me when my booking is confirmed and when I cancel it', async () => {
    const me = await makeUser();
    const event = await makeEvent({ name: 'Afterglow' });
    const { app } = buildTestApp();

    const booking = await request(app).post(`/api/events/${event.id}/book`).set(authHeader(me)).send({ tickets: 2 });
    await request(app).post(`/api/bookings/${booking.body.id}/cancel`).set(authHeader(me));

    expect(await typesFor(me.id)).toEqual(['BOOKING_CONFIRMED', 'BOOKING_CANCELLED']);
    const confirmed = await testDb.notification.findFirstOrThrow({ where: { userId: me.id, type: 'BOOKING_CONFIRMED' } });
    expect(confirmed.title).toBe('Booking confirmed');
    expect(confirmed.body).toContain('Afterglow');
    expect(confirmed.link).toBe(`/tickets/${booking.body.id}`);
  });

  it('tells ticket holders when the admin changes the time or venue', async () => {
    const admin = await makeAdmin();
    const holder = await makeUser();
    const cancelledHolder = await makeUser();
    const event = await makeEvent();
    await makeBooking(holder, event);
    await makeBooking(cancelledHolder, event, { status: 'CANCELLED' });
    const { app } = buildTestApp();

    await request(app).put(`/api/events/${event.id}`).set(authHeader(admin)).send({ venue: 'The Greene Space' });

    expect(await typesFor(holder.id)).toEqual(['EVENT_UPDATED']);
    expect(await typesFor(cancelledHolder.id)).toEqual([]);
  });

  it('does not notify anyone for cosmetic edits such as the description', async () => {
    const admin = await makeAdmin();
    const holder = await makeUser();
    const event = await makeEvent();
    await makeBooking(holder, event);
    const { app } = buildTestApp();

    await request(app).put(`/api/events/${event.id}`).set(authHeader(admin)).send({ description: 'Now with more disco.' });

    expect(await typesFor(holder.id)).toEqual([]);
  });

  it('creates one reminder for confirmed bookings starting within 48 hours, never twice', async () => {
    const me = await makeUser();
    const soon = await makeEvent({ startsAt: new Date(TEST_NOW.getTime() + 20 * HOUR) });
    const later = await makeEvent({ startsAt: daysFromNow(5) });
    await makeBooking(me, soon);
    await makeBooking(me, later);
    const { app } = buildTestApp();

    const first = await request(app).get('/api/notifications').set(authHeader(me));
    const second = await request(app).get('/api/notifications').set(authHeader(me));

    expect(first.status).toBe(200);
    expect(first.body.items.filter((n: { type: string }) => n.type === 'EVENT_REMINDER')).toHaveLength(1);
    expect(second.body.items).toHaveLength(1);
  });

  it('lists newest first with an unread count, and supports mark-read and read-all', async () => {
    const me = await makeUser();
    const event = await makeEvent();
    const { app, clock } = buildTestApp();
    await request(app).post(`/api/events/${event.id}/book`).set(authHeader(me)).send({ tickets: 1 });
    clock.advance(60_000);
    await request(app).post(`/api/events/${event.id}/book`).set(authHeader(me)).send({ tickets: 1 });

    const list = await request(app).get('/api/notifications').set(authHeader(me));
    expect(list.body.unreadCount).toBe(2);
    expect(new Date(list.body.items[0].createdAt) >= new Date(list.body.items[1].createdAt)).toBe(true);

    const readOne = await request(app).post(`/api/notifications/${list.body.items[0].id}/read`).set(authHeader(me));
    expect(readOne.status).toBe(200);
    expect((await request(app).get('/api/notifications').set(authHeader(me))).body.unreadCount).toBe(1);

    await request(app).post('/api/notifications/read-all').set(authHeader(me));
    expect((await request(app).get('/api/notifications').set(authHeader(me))).body.unreadCount).toBe(0);
  });

  it('cannot mark someone else’s notification as read', async () => {
    const owner = await makeUser();
    const stranger = await makeUser();
    const n = await testDb.notification.create({ data: { userId: owner.id, type: 'BOOKING_CONFIRMED', title: 't', body: 'b' } });
    const { app } = buildTestApp();
    const res = await request(app).post(`/api/notifications/${n.id}/read`).set(authHeader(stranger));
    expect(res.status).toBe(404);
  });
});

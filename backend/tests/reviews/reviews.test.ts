import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { authHeader, daysFromNow, makeBooking, makeEvent, makeUser } from '../helpers/factories.js';
import { buildTestApp } from '../helpers/testApp.js';

const pastEvent = () => makeEvent({ name: 'Chromatic Fields', startsAt: daysFromNow(-2) });

describe('event reviews', () => {
  it('lets an attendee review an event that has happened', async () => {
    const me = await makeUser({ name: 'Maya Chen' });
    const event = await pastEvent();
    await makeBooking(me, event);
    const { app } = buildTestApp();

    const res = await request(app).post(`/api/events/${event.id}/reviews`).set(authHeader(me)).send({ rating: 5, comment: 'Unreal light show.' });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ rating: 5, comment: 'Unreal light show.', author: { name: 'Maya Chen' } });
  });

  it('only allows reviews after the event has started', async () => {
    const me = await makeUser();
    const event = await makeEvent();
    await makeBooking(me, event);
    const { app } = buildTestApp();
    const res = await request(app).post(`/api/events/${event.id}/reviews`).set(authHeader(me)).send({ rating: 4 });
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('REVIEW_NOT_ALLOWED');
  });

  it('only allows people with a confirmed booking to review', async () => {
    const neverBooked = await makeUser();
    const cancelled = await makeUser();
    const event = await pastEvent();
    await makeBooking(cancelled, event, { status: 'CANCELLED' });
    const { app } = buildTestApp();

    for (const user of [neverBooked, cancelled]) {
      const res = await request(app).post(`/api/events/${event.id}/reviews`).set(authHeader(user)).send({ rating: 4 });
      expect(res.status).toBe(422);
      expect(res.body.error.code).toBe('REVIEW_NOT_ALLOWED');
    }
  });

  it('prevents duplicate reviews', async () => {
    const me = await makeUser();
    const event = await pastEvent();
    await makeBooking(me, event);
    const { app } = buildTestApp();
    await request(app).post(`/api/events/${event.id}/reviews`).set(authHeader(me)).send({ rating: 4 });
    const again = await request(app).post(`/api/events/${event.id}/reviews`).set(authHeader(me)).send({ rating: 1 });
    expect(again.status).toBe(409);
    expect(again.body.error.code).toBe('ALREADY_REVIEWED');
  });

  it.each([0, 6, 3.5, '5'])('rejects rating %s', async (rating) => {
    const me = await makeUser();
    const event = await pastEvent();
    await makeBooking(me, event);
    const { app } = buildTestApp();
    const res = await request(app).post(`/api/events/${event.id}/reviews`).set(authHeader(me)).send({ rating });
    expect(res.status).toBe(400);
  });

  it('summarises ratings with an average and distribution', async () => {
    const event = await pastEvent();
    const { app } = buildTestApp();
    for (const rating of [5, 5, 4]) {
      const u = await makeUser();
      await makeBooking(u, event);
      await request(app).post(`/api/events/${event.id}/reviews`).set(authHeader(u)).send({ rating });
    }
    const viewer = await makeUser();

    const res = await request(app).get(`/api/events/${event.id}/reviews`).set(authHeader(viewer));
    const detail = await request(app).get(`/api/events/${event.id}`).set(authHeader(viewer));

    expect(res.body).toMatchObject({ average: 4.7, count: 3, distribution: { 1: 0, 2: 0, 3: 0, 4: 1, 5: 2 } });
    expect(res.body.items).toHaveLength(3);
    expect(detail.body).toMatchObject({ averageRating: 4.7, reviewCount: 3 });
  });

  it('tells the client when the viewer can review', async () => {
    const me = await makeUser();
    const event = await pastEvent();
    await makeBooking(me, event);
    const { app } = buildTestApp();

    expect((await request(app).get(`/api/events/${event.id}`).set(authHeader(me))).body.canReview).toBe(true);
    await request(app).post(`/api/events/${event.id}/reviews`).set(authHeader(me)).send({ rating: 3 });
    const after = (await request(app).get(`/api/events/${event.id}`).set(authHeader(me))).body;
    expect(after.canReview).toBe(false);
    expect(after.myReview).toMatchObject({ rating: 3 });
  });

  it('returns an empty summary when there are no reviews, and 404 for unknown events', async () => {
    const viewer = await makeUser();
    const event = await makeEvent();
    const { app } = buildTestApp();
    const res = await request(app).get(`/api/events/${event.id}/reviews`).set(authHeader(viewer));
    expect(res.body).toEqual({ average: null, count: 0, distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }, items: [] });
    expect((await request(app).get('/api/events/missing/reviews').set(authHeader(viewer))).status).toBe(404);
  });
});

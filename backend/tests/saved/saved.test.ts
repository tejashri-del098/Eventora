import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { authHeader, makeEvent, makeUser } from '../helpers/factories.js';
import { buildTestApp } from '../helpers/testApp.js';

describe('saved events (wishlist)', () => {
  it('saves an event, lists it and flags it on the detail page', async () => {
    const me = await makeUser();
    const event = await makeEvent({ name: 'Chromatic Fields' });
    const { app } = buildTestApp();

    const save = await request(app).post(`/api/events/${event.id}/save`).set(authHeader(me));
    const list = await request(app).get('/api/saved').set(authHeader(me));
    const detail = await request(app).get(`/api/events/${event.id}`).set(authHeader(me));

    expect(save.status).toBe(201);
    expect(list.body.map((e: { name: string }) => e.name)).toEqual(['Chromatic Fields']);
    expect(detail.body.isSaved).toBe(true);
  });

  it('lists the most recently saved first', async () => {
    const me = await makeUser();
    const first = await makeEvent();
    const second = await makeEvent();
    const { app, clock } = buildTestApp();
    await request(app).post(`/api/events/${first.id}/save`).set(authHeader(me));
    clock.advance(1000);
    await request(app).post(`/api/events/${second.id}/save`).set(authHeader(me));

    const list = await request(app).get('/api/saved').set(authHeader(me));
    expect(list.body.map((e: { id: string }) => e.id)).toEqual([second.id, first.id]);
  });

  it('rejects saving the same event twice', async () => {
    const me = await makeUser();
    const event = await makeEvent();
    const { app } = buildTestApp();
    await request(app).post(`/api/events/${event.id}/save`).set(authHeader(me));
    const again = await request(app).post(`/api/events/${event.id}/save`).set(authHeader(me));
    expect(again.status).toBe(409);
    expect(again.body.error.code).toBe('ALREADY_SAVED');
  });

  it('removes a saved event', async () => {
    const me = await makeUser();
    const event = await makeEvent();
    const { app } = buildTestApp();
    await request(app).post(`/api/events/${event.id}/save`).set(authHeader(me));

    const remove = await request(app).delete(`/api/events/${event.id}/save`).set(authHeader(me));
    const list = await request(app).get('/api/saved').set(authHeader(me));

    expect(remove.status).toBe(204);
    expect(list.body).toEqual([]);
  });

  it('returns 404 when removing something not saved, or saving an unknown event', async () => {
    const me = await makeUser();
    const event = await makeEvent();
    const { app } = buildTestApp();
    expect((await request(app).delete(`/api/events/${event.id}/save`).set(authHeader(me))).status).toBe(404);
    expect((await request(app).post('/api/events/missing/save').set(authHeader(me))).status).toBe(404);
  });

  it('keeps saved lists private to each user', async () => {
    const me = await makeUser();
    const other = await makeUser();
    const event = await makeEvent();
    const { app } = buildTestApp();
    await request(app).post(`/api/events/${event.id}/save`).set(authHeader(other));
    expect((await request(app).get('/api/saved').set(authHeader(me))).body).toEqual([]);
  });
});

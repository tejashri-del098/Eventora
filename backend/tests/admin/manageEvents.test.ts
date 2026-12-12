import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { authHeader, daysFromNow, makeAdmin, makeEvent, makeUser } from '../helpers/factories.js';
import { buildTestApp } from '../helpers/testApp.js';

describe('admin event management', () => {
  it('lists every event including drafts and past ones', async () => {
    const admin = await makeAdmin();
    await makeEvent({ name: 'Live' });
    await makeEvent({ name: 'Draft', status: 'DRAFT' });
    await makeEvent({ name: 'Past', startsAt: daysFromNow(-3) });
    const { app } = buildTestApp();

    const res = await request(app).get('/api/admin/events').set(authHeader(admin));
    expect(res.body.map((e: { name: string }) => e.name).sort()).toEqual(['Draft', 'Live', 'Past']);
  });

  it('filters by text and status and sorts by bookings', async () => {
    const admin = await makeAdmin();
    await makeEvent({ name: 'Rooftop A', totalSeats: 100, seatsAvailable: 90 });
    await makeEvent({ name: 'Rooftop B', totalSeats: 100, seatsAvailable: 10 });
    await makeEvent({ name: 'Rooftop Draft', status: 'DRAFT' });
    const { app } = buildTestApp();

    const res = await request(app).get('/api/admin/events').query({ q: 'rooftop', status: 'PUBLISHED', sort: 'bookings' }).set(authHeader(admin));
    expect(res.body.map((e: { name: string }) => e.name)).toEqual(['Rooftop B', 'Rooftop A']);
  });

  it('bulk-unpublishes exactly the selected events', async () => {
    const admin = await makeAdmin();
    const user = await makeUser();
    const a = await makeEvent({ name: 'A' });
    const b = await makeEvent({ name: 'B' });
    await makeEvent({ name: 'C' });
    const { app } = buildTestApp();

    const res = await request(app).patch('/api/admin/events/status').set(authHeader(admin)).send({ ids: [a.id, b.id], status: 'DRAFT' });
    const visible = await request(app).get('/api/events').set(authHeader(user));

    expect(res.body).toEqual({ updated: 2 });
    expect(visible.body.map((e: { name: string }) => e.name)).toEqual(['C']);
  });

  it('validates bulk requests and is admin only', async () => {
    const admin = await makeAdmin();
    const user = await makeUser();
    const { app } = buildTestApp();
    expect((await request(app).patch('/api/admin/events/status').set(authHeader(admin)).send({ ids: [], status: 'DRAFT' })).status).toBe(400);
    expect((await request(app).patch('/api/admin/events/status').set(authHeader(admin)).send({ ids: ['x'], status: 'ARCHIVED' })).status).toBe(400);
    expect((await request(app).get('/api/admin/events').set(authHeader(user))).status).toBe(403);
  });
});

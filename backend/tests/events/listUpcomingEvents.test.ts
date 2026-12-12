import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { authHeader, daysFromNow, makeEvent, makeUser } from '../helpers/factories.js';
import { buildTestApp } from '../helpers/testApp.js';

describe('GET /api/events', () => {
  it('lists only upcoming published events, soonest first', async () => {
    const user = await makeUser();
    const later = await makeEvent({ name: 'Later', startsAt: daysFromNow(20) });
    const sooner = await makeEvent({ name: 'Sooner', startsAt: daysFromNow(2) });
    await makeEvent({ name: 'Past', startsAt: daysFromNow(-1) });
    await makeEvent({ name: 'Draft', status: 'DRAFT' });
    const { app } = buildTestApp();

    const res = await request(app).get('/api/events').set(authHeader(user));

    expect(res.status).toBe(200);
    expect(res.body.map((e: { id: string }) => e.id)).toEqual([sooner.id, later.id]);
    expect(res.body[0].hasStarted).toBe(false);
  });

  it('flags sold-out events', async () => {
    const user = await makeUser();
    await makeEvent({ totalSeats: 50, seatsAvailable: 0 });
    const { app } = buildTestApp();
    const res = await request(app).get('/api/events').set(authHeader(user));
    expect(res.body[0]).toMatchObject({ isSoldOut: true, seatsAvailable: 0, ticketsSold: 50 });
  });

  it('requires authentication', async () => {
    const { app } = buildTestApp();
    const res = await request(app).get('/api/events');
    expect(res.status).toBe(401);
  });
});

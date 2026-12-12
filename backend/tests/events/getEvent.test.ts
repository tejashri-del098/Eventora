import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { authHeader, makeAdmin, makeEvent, makeUser } from '../helpers/factories.js';
import { buildTestApp } from '../helpers/testApp.js';

describe('GET /api/events/:id', () => {
  it('returns event details with personal flags', async () => {
    const user = await makeUser();
    const event = await makeEvent({ name: 'Chromatic Fields' });
    const { app } = buildTestApp();
    const res = await request(app).get(`/api/events/${event.id}`).set(authHeader(user));

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      id: event.id,
      name: 'Chromatic Fields',
      isSaved: false,
      onWaitlist: false,
      averageRating: null,
      reviewCount: 0,
      canReview: false,
      myReview: null,
    });
  });

  it('returns 404 for an unknown id', async () => {
    const user = await makeUser();
    const { app } = buildTestApp();
    const res = await request(app).get('/api/events/does-not-exist').set(authHeader(user));
    expect(res.status).toBe(404);
  });

  it('hides drafts from users but shows them to admins', async () => {
    const user = await makeUser();
    const admin = await makeAdmin();
    const draft = await makeEvent({ status: 'DRAFT' });
    const { app } = buildTestApp();

    expect((await request(app).get(`/api/events/${draft.id}`).set(authHeader(user))).status).toBe(404);
    expect((await request(app).get(`/api/events/${draft.id}`).set(authHeader(admin))).status).toBe(200);
  });
});

import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import type { User } from '@prisma/client';
import { authHeader, makeEvent, makeUser } from '../helpers/factories.js';
import { buildTestApp } from '../helpers/testApp.js';

let user: User;
const search = async (query: Record<string, string | number>) => {
  const { app } = buildTestApp();
  return request(app).get('/api/events/search').query(query).set(authHeader(user));
};
const names = (res: request.Response) => res.body.map((e: { name: string }) => e.name);

beforeEach(async () => {
  user = await makeUser();
  await makeEvent({ name: 'Afterglow: Rooftop Sessions', venue: 'Elsewhere Rooftop', city: 'Brooklyn', category: 'concert', priceCents: 4200, startsAt: new Date('2026-06-13T23:00:00Z'), totalSeats: 300, seatsAvailable: 24 });
  await makeEvent({ name: 'Brooklyn Night Market', venue: 'Industry City', city: 'Brooklyn', category: 'festival', priceCents: 1800, startsAt: new Date('2026-06-14T21:00:00Z'), totalSeats: 100, seatsAvailable: 0 });
  await makeEvent({ name: 'Chromatic Fields', venue: 'Lightbox Gallery', city: 'Manhattan', category: 'theatre', priceCents: 2800, startsAt: new Date('2026-06-19T22:30:00Z'), totalSeats: 100, seatsAvailable: 90 });
  await makeEvent({ name: 'The Future Is Local', venue: 'The Greene Space', city: 'Manhattan', category: 'conference', priceCents: 2400, startsAt: new Date('2026-06-25T22:00:00Z') });
  await makeEvent({ name: 'Old Rooftop Party', category: 'concert', startsAt: new Date('2026-05-01T22:00:00Z') });
});

describe('GET /api/events/search', () => {
  it('matches the name case-insensitively and skips past events', async () => {
    expect(names(await search({ q: 'rooftop' }))).toEqual(['Afterglow: Rooftop Sessions']);
  });

  it('matches venue or city', async () => {
    expect(names(await search({ venue: 'brooklyn' }))).toEqual(['Afterglow: Rooftop Sessions', 'Brooklyn Night Market']);
    expect(names(await search({ venue: 'lightbox' }))).toEqual(['Chromatic Fields']);
  });

  it('filters by category', async () => {
    expect(names(await search({ category: 'theatre' }))).toEqual(['Chromatic Fields']);
  });

  it('filters by an inclusive date range (date-only "to" includes the whole day)', async () => {
    expect(names(await search({ from: '2026-06-14', to: '2026-06-19' }))).toEqual(['Brooklyn Night Market', 'Chromatic Fields']);
  });

  it('never returns started events even if "from" is in the past', async () => {
    expect(names(await search({ from: '2026-04-01', to: '2026-06-13' }))).toEqual(['Afterglow: Rooftop Sessions']);
  });

  it('filters by an inclusive price range', async () => {
    expect(names(await search({ minPrice: 18, maxPrice: 28 }))).toEqual(['Brooklyn Night Market', 'Chromatic Fields', 'The Future Is Local']);
  });

  it('combines filters with AND', async () => {
    expect(names(await search({ venue: 'manhattan', maxPrice: 25 }))).toEqual(['The Future Is Local']);
  });

  it('sorts by price descending', async () => {
    expect(names(await search({ sort: 'price_desc' }))[0]).toBe('Afterglow: Rooftop Sessions');
  });

  it('sorts by popularity (tickets sold)', async () => {
    expect(names(await search({ sort: 'popularity' }))).toEqual([
      'Afterglow: Rooftop Sessions',
      'Brooklyn Night Market',
      'Chromatic Fields',
      'The Future Is Local',
    ]);
  });

  it('returns an empty list when nothing matches', async () => {
    const res = await search({ q: 'no such thing' });
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it.each([
    ['unknown category', { category: 'nope' }],
    ['min above max', { minPrice: 50, maxPrice: 10 }],
    ['bad date', { from: 'yesterday' }],
    ['bad sort', { sort: 'random' }],
  ])('rejects %s with VALIDATION_ERROR', async (_label, query) => {
    const res = await search(query);
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});

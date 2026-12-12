import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { buildTestApp } from './helpers/testApp.js';

describe('app shell', () => {
  it('GET /api/health reports ok', async () => {
    const { app } = buildTestApp();
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('unknown API routes return a NOT_FOUND error body', async () => {
    const { app } = buildTestApp();
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('malformed JSON bodies return VALIDATION_ERROR', async () => {
    const { app } = buildTestApp();
    const res = await request(app).post('/api/health').set('Content-Type', 'application/json').send('{"bad json');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});

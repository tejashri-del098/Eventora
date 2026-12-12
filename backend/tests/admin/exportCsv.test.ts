import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { authHeader, makeAdmin, makeBooking, makeEvent, makeUser } from '../helpers/factories.js';
import { buildTestApp } from '../helpers/testApp.js';

describe('GET /api/admin/bookings/export.csv', () => {
  it('exports bookings as CSV with a header row', async () => {
    const admin = await makeAdmin();
    const user = await makeUser({ name: 'Alex Morgan', email: 'alex@example.com' });
    const event = await makeEvent({ code: 'AFTG-0613', name: 'Afterglow', priceCents: 4200 });
    const booking = await makeBooking(user, event, { tickets: 2 });
    const { app } = buildTestApp();

    const res = await request(app).get('/api/admin/bookings/export.csv').set(authHeader(admin));

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/csv');
    expect(res.headers['content-disposition']).toContain('attachment; filename="eventora-bookings');
    const [header, row] = res.text.trim().split('\r\n');
    expect(header).toBe('Ticket Code,Event Code,Event,Attendee,Email,Tickets,Total,Status,Booked At,Checked In At');
    expect(row).toBe(`${booking.ticketCode},AFTG-0613,Afterglow,Alex Morgan,alex@example.com,2,84.00,CONFIRMED,${booking.createdAt.toISOString()},`);
  });

  it('escapes commas and quotes and neutralises spreadsheet formulas', async () => {
    const admin = await makeAdmin();
    const user = await makeUser({ name: '=HYPERLINK("evil")' });
    const event = await makeEvent({ name: 'Rock, "Live"' });
    await makeBooking(user, event);
    const { app } = buildTestApp();

    const res = await request(app).get('/api/admin/bookings/export.csv').set(authHeader(admin));
    const row = res.text.trim().split('\r\n')[1];

    expect(row).toContain('"Rock, ""Live"""');
    expect(row).toContain(`"'=HYPERLINK(""evil"")"`);
  });

  it('can be limited to one event', async () => {
    const admin = await makeAdmin();
    const user = await makeUser();
    const a = await makeEvent();
    await makeBooking(user, a);
    await makeBooking(user, await makeEvent());
    const { app } = buildTestApp();

    const res = await request(app).get('/api/admin/bookings/export.csv').query({ eventId: a.id }).set(authHeader(admin));
    expect(res.text.trim().split('\r\n')).toHaveLength(2);
  });
});

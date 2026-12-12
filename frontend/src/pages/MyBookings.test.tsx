import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { makeBooking, makeEvent, mockApi, renderWithProviders } from '../test/utils';
import { MyBookings } from './MyBookings';

const upcoming = makeBooking({ id: 'b-up', event: makeEvent({ id: 'e1', name: 'Afterglow' }) });
const past = makeBooking({ id: 'b-past', canCancel: false, event: makeEvent({ id: 'e2', name: 'Chromatic Fields', hasStarted: true }) });
const cancelled = makeBooking({ id: 'b-cx', status: 'CANCELLED', canCancel: false, event: makeEvent({ id: 'e3', name: 'Future Is Local' }) });

describe('My bookings page', () => {
  it('shows a Cancel button only on bookings that can still be cancelled', async () => {
    mockApi({ 'GET /bookings/me': [upcoming, past, cancelled] });
    renderWithProviders(<MyBookings />);

    const rows = await screen.findAllByRole('listitem');
    expect(rows).toHaveLength(3);
    expect(within(rows[0]).getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
    expect(within(rows[1]).queryByRole('button', { name: 'Cancel' })).not.toBeInTheDocument();
    expect(within(rows[2]).queryByRole('button', { name: 'Cancel' })).not.toBeInTheDocument();
  });

  it('filters by tab', async () => {
    mockApi({ 'GET /bookings/me': [upcoming, past, cancelled] });
    renderWithProviders(<MyBookings />);
    await screen.findAllByRole('listitem');

    await userEvent.click(screen.getByRole('tab', { name: /completed/i }));
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByText('Chromatic Fields')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('tab', { name: /cancelled/i }));
    expect(screen.getByText('Future Is Local')).toBeInTheDocument();
  });

  it('asks for confirmation, then cancels', async () => {
    const calls = mockApi({ 'GET /bookings/me': [upcoming], 'POST /bookings/b-up/cancel': { ...upcoming, status: 'CANCELLED', canCancel: false } });
    renderWithProviders(<MyBookings />);
    await userEvent.click(await screen.findByRole('button', { name: 'Cancel' }));

    expect(screen.getByText('This releases 2 tickets for Afterglow. You can’t undo this, and the seats may be booked by someone else.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Cancel booking' }));

    expect(calls.some((c) => c.method === 'POST' && c.path === '/bookings/b-up/cancel')).toBe(true);
    expect(await screen.findByText('Booking cancelled — 2 tickets released.')).toBeInTheDocument();
  });

  it('invites people to explore when they have no bookings', async () => {
    mockApi({ 'GET /bookings/me': [] });
    renderWithProviders(<MyBookings />);
    expect(await screen.findByText('No bookings yet')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Explore events' })).toHaveAttribute('href', '/explore');
  });
});

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { makeEvent, mockApi, NOW, renderWithProviders } from '../../test/utils';
import { EventCard } from './EventCard';

describe('<EventCard>', () => {
  it('shows the essentials: name, venue, price and a link to details', () => {
    renderWithProviders(<EventCard event={makeEvent()} now={NOW} />);
    expect(screen.getByRole('link', { name: 'Afterglow: Rooftop Sessions' })).toHaveAttribute('href', '/events/evt-1');
    expect(screen.getByText('Elsewhere Rooftop, Brooklyn')).toBeInTheDocument();
    expect(screen.getByText('$42')).toBeInTheDocument();
    expect(screen.getByText('Music')).toBeInTheDocument();
  });

  it('shows "Only N left" when seats are genuinely low', () => {
    renderWithProviders(<EventCard event={makeEvent({ seatsAvailable: 6 })} now={NOW} />);
    expect(screen.getByText('Only 6 left')).toBeInTheDocument();
  });

  it('shows a sold-out badge', () => {
    renderWithProviders(<EventCard event={makeEvent({ seatsAvailable: 0, isSoldOut: true })} now={NOW} />);
    expect(screen.getByText('Sold out')).toBeInTheDocument();
  });

  it('saves the event when the heart is pressed', async () => {
    const calls = mockApi({ 'POST /events/evt-1/save': { saved: true }, 'GET /saved': [] });
    renderWithProviders(<EventCard event={makeEvent()} now={NOW} />);
    const heart = screen.getByRole('button', { name: /save afterglow/i });
    expect(heart).toHaveAttribute('aria-pressed', 'false');

    await userEvent.click(heart);

    expect(calls.some((c) => c.method === 'POST' && c.path === '/events/evt-1/save')).toBe(true);
    expect(await screen.findByText('Saved to your events')).toBeInTheDocument();
  });
});

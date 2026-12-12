import { screen } from '@testing-library/react';
import { makeEvent, NOW, renderWithProviders } from '../../test/utils';
import { BookButton } from './BookButton';

describe('<BookButton>', () => {
  it('is enabled for an upcoming event with seats', () => {
    renderWithProviders(<BookButton event={makeEvent()} now={NOW} />);
    expect(screen.getByRole('button', { name: /book tickets/i })).toBeEnabled();
  });

  it('is disabled and says "Sold out" when no seats are left', () => {
    renderWithProviders(<BookButton event={makeEvent({ seatsAvailable: 0, isSoldOut: true })} now={NOW} />);
    expect(screen.getByRole('button', { name: 'Sold out' })).toBeDisabled();
  });

  it('is disabled and says "Event started" once the event has begun', () => {
    renderWithProviders(<BookButton event={makeEvent({ startsAt: '2026-06-01T15:00:00.000Z' })} now={NOW} />);
    expect(screen.getByRole('button', { name: 'Event started' })).toBeDisabled();
  });
});

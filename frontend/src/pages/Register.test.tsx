import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { mockApi, renderWithProviders } from '../test/utils';
import { Register, validateRegistration } from './Register';

describe('registration', () => {
  it('validates name, email and password like the API does', () => {
    expect(validateRegistration({ name: '', email: 'alex@example', password: 'short' })).toEqual({
      name: 'Enter your name.',
      email: 'Enter a valid email address.',
      password: 'Use at least 8 characters.',
    });
    expect(validateRegistration({ name: 'Alex', email: 'alex@example.com', password: 'longenough' })).toEqual({});
  });

  it('shows inline errors and does not call the API for invalid input', async () => {
    const calls = mockApi({});
    renderWithProviders(<Register />);
    await userEvent.type(screen.getByLabelText('Email address'), 'alex@example');
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }));

    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument();
    expect(screen.getByText('Use at least 8 characters.')).toBeInTheDocument();
    expect(calls).toHaveLength(0);
  });

  it('explains when the email is already registered', async () => {
    mockApi({
      'POST /auth/register': () =>
        new Response(JSON.stringify({ error: { code: 'EMAIL_TAKEN', message: 'An account with this email already exists.' } }), {
          status: 409,
          headers: { 'content-type': 'application/json' },
        }),
    });
    renderWithProviders(<Register />);
    await userEvent.type(screen.getByLabelText('Full name'), 'Alex Morgan');
    await userEvent.type(screen.getByLabelText('Email address'), 'alex@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'supersecret');
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByText('An account with this email already exists.')).toBeInTheDocument();
  });
});

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router';
import { ToastProvider } from '../components/ui/Toast';
import { AuthProvider } from '../lib/auth';
import type { Booking, EventItem } from '../lib/types';

/** Renders with router, React Query, auth and toasts. */
export function renderWithProviders(ui: ReactElement, { route = '/' } = {}) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[route]}>
        <AuthProvider>
          <ToastProvider>{ui}</ToastProvider>
        </AuthProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

export const NOW = new Date('2026-06-01T16:00:00.000Z');

export function makeEvent(overrides: Partial<EventItem> = {}): EventItem {
  return {
    id: 'evt-1',
    code: 'AFTG-0613',
    name: 'Afterglow: Rooftop Sessions',
    description: 'An open-air evening.',
    venue: 'Elsewhere Rooftop',
    city: 'Brooklyn',
    category: 'concert',
    startsAt: '2026-06-13T23:00:00.000Z',
    price: 42,
    totalSeats: 300,
    seatsAvailable: 120,
    ticketsSold: 180,
    imageUrl: null,
    status: 'PUBLISHED',
    isSoldOut: false,
    hasStarted: false,
    averageRating: null,
    reviewCount: 0,
    ...overrides,
  };
}

export function makeBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    id: 'bk-1',
    ticketCode: 'EVT-260613-A7K2',
    tickets: 2,
    unitPrice: 42,
    totalPrice: 84,
    status: 'CONFIRMED',
    bookedAt: '2026-05-20T10:00:00.000Z',
    cancelledAt: null,
    checkedInAt: null,
    canCancel: true,
    event: makeEvent(),
    ...overrides,
  };
}

/** Mocks fetch with a handler keyed by "METHOD /path". */
export function mockApi(routes: Record<string, unknown | ((body: unknown) => unknown)>) {
  const calls: { method: string; path: string; body: unknown }[] = [];
  globalThis.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input), 'http://localhost');
    const method = init?.method ?? 'GET';
    const path = url.pathname.replace(/^\/api/, '');
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    calls.push({ method, path, body });
    const handler = routes[`${method} ${path}`];
    if (handler === undefined) return new Response(JSON.stringify({ error: { code: 'NOT_FOUND', message: 'Not mocked' } }), { status: 404, headers: { 'content-type': 'application/json' } });
    const result = typeof handler === 'function' ? (handler as (b: unknown) => unknown)(body) : handler;
    if (result instanceof Response) return result;
    return new Response(JSON.stringify(result), { status: 200, headers: { 'content-type': 'application/json' } });
  }) as typeof fetch;
  return calls;
}

import { ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { EventPoster } from '../components/events/EventPoster';
import { Page, PageHeader } from '../components/layout/AppLayout';
import { Button, ButtonLink } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { Input } from '../components/ui/Field';
import { QuantityStepper } from '../components/ui/QuantityStepper';
import { Skeleton } from '../components/ui/Skeleton';
import { useBookTickets } from '../hooks/bookings';
import { useEvent } from '../hooks/events';
import { ApiError } from '../lib/api';
import { useAuth } from '../lib/auth';
import { bookingState, maxTicketsFor } from '../lib/eventState';
import { formatEventDate, formatMoney, pluralize } from '../lib/format';

/** Step 1 of 2: choose quantity and confirm. Total = price × tickets (no fees). */
export function Checkout() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: event, isLoading } = useEvent(id);
  const book = useBookTickets();
  const [tickets, setTickets] = useState(1);
  const [error, setError] = useState<string | null>(null);

  if (isLoading) {
    return (
      <Page>
        <Skeleton className="h-12 w-72" />
        <Skeleton className="mt-8 h-80 rounded-2xl" />
      </Page>
    );
  }
  if (!event) return <Page><EmptyState title="Event not found" body="It may have been removed." action={<ButtonLink to="/explore">Back to Explore</ButtonLink>} /></Page>;

  const state = bookingState(event);
  const max = maxTicketsFor(event);
  const total = event.price * tickets;

  const confirm = () => {
    setError(null);
    book.mutate(
      { eventId: event.id, tickets },
      {
        onSuccess: (booking) => navigate(`/bookings/${booking.id}/complete`, { replace: true, state: { booking } }),
        onError: (err) => setError(err instanceof ApiError ? err.message : 'Booking failed. Please try again.'),
      },
    );
  };

  return (
    <Page className="max-w-5xl">
      <PageHeader eyebrow="Checkout · Step 1 of 2" title="Book your tickets" subtitle="Review your selection before confirming." />

      {!state.bookable ? (
        <EmptyState
          title={state.label === 'Sold out' ? 'This event is sold out' : 'Booking is closed'}
          body={state.label === 'Sold out' ? 'Join the waitlist on the event page and we’ll tell you if seats open up.' : 'This event has already started.'}
          action={<ButtonLink to={`/events/${event.id}`}>Back to event</ButtonLink>}
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <Card className="p-5 sm:p-6">
            <h2 className="text-xl font-bold">General admission</h2>
            <p className="mt-1 text-sm text-muted">
              Standard entry · {pluralize(event.seatsAvailable, 'seat')} left · Up to {max} tickets per booking
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
              <span className="font-semibold">Quantity</span>
              <QuantityStepper value={Math.min(tickets, max)} max={max} onChange={setTickets} disabled={book.isPending} />
            </div>

            <h2 className="mt-8 text-xl font-bold">Attendee contact</h2>
            <p className="mt-1 text-sm text-muted">Tickets are issued to your account.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Input label="Full name" value={user?.name ?? ''} readOnly />
              <Input label="Email address" value={user?.email ?? ''} readOnly />
            </div>
          </Card>

          <div className="lg:sticky lg:top-24 lg:self-start">
            <Card className="overflow-hidden">
              <div className="aspect-[16/7]">
                <EventPoster code={event.code} category={event.category} name={event.name} imageUrl={event.imageUrl} />
              </div>
              <div className="p-5 sm:p-6">
                <h2 className="text-lg font-bold">Order summary</h2>
                <p className="mt-2 font-semibold">
                  <Link to={`/events/${event.id}`} className="hover:underline">
                    {event.name}
                  </Link>
                </p>
                <p className="text-sm text-muted">{formatEventDate(event.startsAt)}</p>
                <dl className="mt-5 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-muted">
                      {tickets} × General admission ({formatMoney(event.price)})
                    </dt>
                    <dd className="font-semibold">{formatMoney(total)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted">Booking fees</dt>
                    <dd className="font-semibold text-success">None</dd>
                  </div>
                  <div className="flex justify-between border-t border-line pt-3 text-base">
                    <dt className="font-bold">Total · USD</dt>
                    <dd className="text-xl font-extrabold" data-testid="order-total">
                      {formatMoney(total)}
                    </dd>
                  </div>
                </dl>
                {error && (
                  <p role="alert" className="mt-4 rounded-xl bg-danger-soft px-3 py-2.5 text-sm font-medium text-danger">
                    {error}
                  </p>
                )}
                <Button size="lg" className="mt-5 w-full" loading={book.isPending} onClick={confirm}>
                  {book.isPending ? 'Confirming booking…' : 'Confirm booking'}
                </Button>
                <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
                  <ShieldCheck className="size-4" /> Your tickets will appear in My Event Wallet.
                </p>
              </div>
            </Card>
          </div>
        </div>
      )}
    </Page>
  );
}

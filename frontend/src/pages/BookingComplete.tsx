import confetti from 'canvas-confetti';
import { CheckCircle2 } from 'lucide-react';
import { useEffect } from 'react';
import { useLocation, useParams } from 'react-router';
import { Page, PageHeader } from '../components/layout/AppLayout';
import { Badge } from '../components/ui/Badge';
import { ButtonLink } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { TicketQR } from '../components/tickets/TicketQR';
import { useBooking } from '../hooks/bookings';
import { formatEventDate, formatMoney, pluralize } from '../lib/format';
import type { Booking } from '../lib/types';

/** Step 2 of 2: the ticket "prints" out with a short burst of confetti. */
export function BookingComplete() {
  const { id } = useParams();
  const location = useLocation();
  const fromState = (location.state as { booking?: Booking } | null)?.booking;
  const { data } = useBooking(fromState ? undefined : id);
  const booking = fromState ?? data;

  useEffect(() => {
    if (!booking || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const colors = ['#4F46E5', '#8B5CF6', '#EC4899', '#F59E0B', '#22D3EE'];
    confetti({ particleCount: 90, spread: 75, origin: { y: 0.35 }, colors, disableForReducedMotion: true });
  }, [booking]);

  return (
    <Page className="max-w-3xl">
      <PageHeader eyebrow="Checkout · Step 2 of 2" title="Booking complete" subtitle="Your next night out is on the calendar." />
      {!booking ? (
        <Skeleton className="h-96 rounded-3xl" />
      ) : (
        <div className="animate-ticket-print overflow-hidden rounded-3xl border border-line bg-surface">
          <div className="p-6 sm:p-8">
            <Badge tone="success">
              <CheckCircle2 className="size-3.5" /> Confirmed
            </Badge>
            <h2 className="mt-3 text-3xl font-extrabold">You’re going!</h2>
            <p className="mt-2 text-muted">
              {pluralize(booking.tickets, 'ticket')} for <span className="font-semibold text-ink">{booking.event.name}</span>{' '}
              {booking.tickets > 1 ? 'are' : 'is'} ready in your Event Wallet. A confirmation is in your notifications.
            </p>
            <dl className="mt-6 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
              <Item label="Booking ID" value={booking.ticketCode} mono />
              <Item label="Date" value={formatEventDate(booking.event.startsAt)} />
              <Item label="Tickets" value={String(booking.tickets)} />
              <Item label="Total paid" value={formatMoney(booking.totalPrice)} />
            </dl>
          </div>
          <div className="perforation mx-0" />
          <div className="flex flex-col items-center gap-6 p-6 sm:flex-row sm:p-8">
            <TicketQR code={booking.ticketCode} size={140} />
            <div className="w-full flex-1 space-y-2.5">
              <ButtonLink to={`/tickets/${booking.id}`} size="lg" className="w-full">
                Open my digital ticket
              </ButtonLink>
              <ButtonLink to="/wallet" variant="secondary" size="lg" className="w-full">
                Go to My Event Wallet
              </ButtonLink>
              <ButtonLink to="/explore" variant="ghost" className="w-full">
                Back to Explore
              </ButtonLink>
            </div>
          </div>
        </div>
      )}
    </Page>
  );
}

function Item({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <dt className="text-xs font-semibold text-muted">{label}</dt>
      <dd className={`mt-0.5 font-bold ${mono ? 'tracking-wide' : ''}`}>{value}</dd>
    </div>
  );
}

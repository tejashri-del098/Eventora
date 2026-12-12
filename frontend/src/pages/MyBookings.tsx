import { Ticket } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { EventPoster } from '../components/events/EventPoster';
import { Page, PageHeader } from '../components/layout/AppLayout';
import { Badge } from '../components/ui/Badge';
import { Button, ButtonLink } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { Skeleton } from '../components/ui/Skeleton';
import { useToast } from '../components/ui/Toast';
import { useCancelBooking, useMyBookings } from '../hooks/bookings';
import { formatEventDate, formatMoney, pluralize } from '../lib/format';
import type { Booking } from '../lib/types';
import { bookingPhase, PHASE_LABEL, PHASE_TONE, type BookingTab } from './bookingStatus';

const TABS: { id: BookingTab; label: string }[] = [
  { id: 'all', label: 'All bookings' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
];

export function MyBookings() {
  const { data: bookings, isLoading } = useMyBookings();
  const [tab, setTab] = useState<BookingTab>('all');
  const [toCancel, setToCancel] = useState<Booking | null>(null);
  const cancel = useCancelBooking();
  const toast = useToast();

  const visible = (bookings ?? []).filter((b) => tab === 'all' || bookingPhase(b) === tab);

  const confirmCancel = () => {
    if (!toCancel) return;
    cancel.mutate(toCancel.id, {
      onSuccess: () => {
        toast.success(`Booking cancelled — ${pluralize(toCancel.tickets, 'ticket')} released.`);
        setToCancel(null);
      },
      onError: (err) => {
        toast.error(err.message);
        setToCancel(null);
      },
    });
  };

  return (
    <Page>
      <PageHeader eyebrow="Your account" title="My bookings" subtitle="Track upcoming plans and revisit past bookings." />

      <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Filter bookings">
        {TABS.map((t) => {
          const count = t.id === 'all' ? bookings?.length : bookings?.filter((b) => bookingPhase(b) === t.id).length;
          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`h-10 rounded-xl px-4 text-sm font-semibold ${tab === t.id ? 'bg-brand-soft text-brand-ink' : 'border border-line bg-surface hover:bg-surface-2'}`}
            >
              {t.label}
              {count !== undefined && <span className="ml-1.5 text-muted">{count}</span>}
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}</div>
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<Ticket className="size-5" />}
          title={tab === 'all' ? 'No bookings yet' : `No ${PHASE_LABEL[tab as Exclude<BookingTab, 'all'>].toLowerCase()} bookings`}
          body={tab === 'all' ? 'When you book an event, it shows up here with your tickets.' : 'Try another tab.'}
          action={tab === 'all' ? <ButtonLink to="/explore">Explore events</ButtonLink> : undefined}
        />
      ) : (
        <ul className="space-y-3">
          {visible.map((b) => {
            const phase = bookingPhase(b);
            return (
              <li key={b.id} className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4 sm:flex-row sm:items-center">
                <div className="aspect-[16/9] w-full shrink-0 overflow-hidden rounded-xl sm:h-20 sm:w-28">
                  <EventPoster code={b.event.code} category={b.event.category} name={b.event.name} imageUrl={b.event.imageUrl} />
                </div>
                <div className="min-w-0 flex-1">
                  <Link to={`/events/${b.event.id}`} className="text-lg font-bold hover:underline">
                    {b.event.name}
                  </Link>
                  <p className="text-sm text-muted">
                    {formatEventDate(b.event.startsAt)} · {b.event.venue}, {b.event.city}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                    <Badge tone={PHASE_TONE[phase]}>{PHASE_LABEL[phase]}</Badge>
                    <span className="text-muted">
                      {pluralize(b.tickets, 'ticket')} · {formatMoney(b.totalPrice)} · {b.ticketCode}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2 sm:flex-col">
                  {b.status === 'CONFIRMED' && (
                    <ButtonLink to={`/tickets/${b.id}`} variant="secondary" size="sm" className="flex-1">
                      View ticket
                    </ButtonLink>
                  )}
                  {b.canCancel && (
                    <Button variant="danger-ghost" size="sm" className="flex-1" onClick={() => setToCancel(b)}>
                      Cancel
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Modal
        open={Boolean(toCancel)}
        onClose={() => !cancel.isPending && setToCancel(null)}
        title="Cancel this booking?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setToCancel(null)} disabled={cancel.isPending}>
              Keep booking
            </Button>
            <Button variant="danger" onClick={confirmCancel} loading={cancel.isPending}>
              Cancel booking
            </Button>
          </>
        }
      >
        {toCancel && (
          <p>
            This releases {pluralize(toCancel.tickets, 'ticket')} for {toCancel.event.name}. You can’t undo this, and the seats may be booked by someone else.
          </p>
        )}
      </Modal>
    </Page>
  );
}

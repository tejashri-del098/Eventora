import { CalendarPlus, Download } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { EventPoster } from '../components/events/EventPoster';
import { Page } from '../components/layout/AppLayout';
import { Badge } from '../components/ui/Badge';
import { Button, ButtonLink } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { Skeleton } from '../components/ui/Skeleton';
import { useToast } from '../components/ui/Toast';
import { Countdown } from '../components/tickets/Countdown';
import { TicketQR } from '../components/tickets/TicketQR';
import { useBooking, useCancelBooking } from '../hooks/bookings';
import { useAuth } from '../lib/auth';
import { categoryLabel, formatEventDate, formatMoney, formatTime, pluralize } from '../lib/format';
import { downloadIcs } from '../lib/ics';
import { downloadTicketPdf } from '../lib/ticketPdf';
import { bookingPhase, PHASE_LABEL, PHASE_TONE } from './bookingStatus';

export function Ticket() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data: booking, isLoading } = useBooking(id);
  const cancel = useCancelBooking();
  const toast = useToast();
  const [confirming, setConfirming] = useState(false);
  const [downloading, setDownloading] = useState(false);

  if (isLoading) return <Page className="max-w-xl"><Skeleton className="h-[640px] rounded-3xl" /></Page>;
  if (!booking || !user) return <Page><EmptyState title="Ticket not found" body="It may belong to another account." action={<ButtonLink to="/wallet">Back to wallet</ButtonLink>} /></Page>;

  const phase = bookingPhase(booking);
  const { event } = booking;

  const pdf = async () => {
    setDownloading(true);
    try {
      await downloadTicketPdf(booking, user);
    } catch {
      toast.error('Could not create the PDF. Try again.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Page className="max-w-xl">
      <nav className="mb-4 text-sm text-muted">
        <Link to="/wallet" className="hover:text-ink">My Event Wallet</Link> / Ticket details
      </nav>
      <h1 className="text-4xl font-extrabold">Your digital ticket</h1>
      <p className="mt-1 text-muted">Show this pass at the entrance.</p>

      <article className="mt-6 overflow-hidden rounded-3xl border border-line bg-surface shadow-[0_24px_60px_-30px_rgba(79,70,229,0.45)]">
        <div className="relative aspect-[16/9]">
          <EventPoster code={event.code} category={event.category} name={event.name} imageUrl={event.imageUrl} />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-night via-night/85 to-transparent p-5 pt-16 text-white">
            <p className="text-xs font-semibold text-indigo-200">Eventora / General admission</p>
            <p className="mt-1 text-2xl font-extrabold leading-tight">{event.name}</p>
            <p className="mt-1 text-sm text-indigo-100">
              {formatEventDate(event.startsAt)} · {event.venue}
            </p>
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-4 p-5 text-sm sm:p-6">
          <Field label="Attendee" value={user.name} />
          <Field label="Booking ID" value={booking.ticketCode} />
          <Field label="Quantity" value={pluralize(booking.tickets, 'ticket')} />
          <div>
            <dt className="text-xs font-semibold text-muted">Status</dt>
            <dd className="mt-1">
              <Badge tone={PHASE_TONE[phase]}>{booking.checkedInAt ? 'Checked in' : PHASE_LABEL[phase]}</Badge>
            </dd>
          </div>
          <Field label="Doors" value={formatTime(event.startsAt)} />
          <Field label="Paid" value={formatMoney(booking.totalPrice)} />
        </dl>
        <div className="perforation" />
        <div className="flex flex-col items-center p-6 text-center">
          <TicketQR code={booking.ticketCode} size={200} dimmed={booking.status === 'CANCELLED'} />
          <p className="mt-3 font-bold tracking-[0.2em]">{booking.ticketCode}</p>
          {booking.status === 'CANCELLED' ? (
            <p className="mt-1 text-sm font-semibold text-danger">This ticket was cancelled and can’t be used.</p>
          ) : phase === 'confirmed' ? (
            <div className="mt-2">
              <Countdown startsAt={event.startsAt} />
            </div>
          ) : (
            <p className="mt-1 text-sm text-muted">{categoryLabel(event.category)} · this event has started.</p>
          )}
        </div>
      </article>

      <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
        <Button variant="secondary" onClick={pdf} loading={downloading} disabled={booking.status === 'CANCELLED'}>
          <Download className="size-4" /> Download ticket PDF
        </Button>
        <Button
          variant="secondary"
          disabled={booking.status === 'CANCELLED'}
          onClick={() =>
            downloadIcs(
              { uid: booking.id, title: event.name, start: new Date(event.startsAt), location: `${event.venue}, ${event.city}`, description: `Booking ${booking.ticketCode} · ${pluralize(booking.tickets, 'ticket')}` },
              `${booking.ticketCode}.ics`,
            )
          }
        >
          <CalendarPlus className="size-4" /> Add to calendar
        </Button>
        {booking.canCancel && (
          <Button variant="danger-ghost" className="sm:col-span-2" onClick={() => setConfirming(true)}>
            Cancel booking
          </Button>
        )}
      </div>

      <Modal
        open={confirming}
        onClose={() => setConfirming(false)}
        title="Cancel this booking?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirming(false)}>Keep booking</Button>
            <Button
              variant="danger"
              loading={cancel.isPending}
              onClick={() =>
                cancel.mutate(booking.id, {
                  onSuccess: () => {
                    toast.success('Booking cancelled.');
                    setConfirming(false);
                  },
                  onError: (err) => toast.error(err.message),
                })
              }
            >
              Cancel booking
            </Button>
          </>
        }
      >
        This releases {pluralize(booking.tickets, 'ticket')} for {event.name}. You can’t undo this.
      </Modal>
    </Page>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold text-muted">{label}</dt>
      <dd className="mt-0.5 font-bold">{value}</dd>
    </div>
  );
}

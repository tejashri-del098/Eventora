import { Wallet as WalletIcon } from 'lucide-react';
import { EventPoster } from '../components/events/EventPoster';
import { Page, PageHeader } from '../components/layout/AppLayout';
import { Badge } from '../components/ui/Badge';
import { ButtonLink } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Skeleton } from '../components/ui/Skeleton';
import { Countdown } from '../components/tickets/Countdown';
import { useMyBookings } from '../hooks/bookings';
import { formatEventDate, pluralize } from '../lib/format';
import type { Booking } from '../lib/types';

/** Every confirmed ticket, split into upcoming and past. */
export function Wallet() {
  const { data, isLoading } = useMyBookings();
  const confirmed = (data ?? []).filter((b) => b.status === 'CONFIRMED');
  const upcoming = confirmed.filter((b) => !b.event.hasStarted).sort((a, b) => a.event.startsAt.localeCompare(b.event.startsAt));
  const past = confirmed.filter((b) => b.event.hasStarted);

  return (
    <Page>
      <PageHeader eyebrow="Your tickets" title="My Event Wallet" subtitle="Keep your passes ready before you head out." />
      {isLoading ? (
        <div className="space-y-3">{[1, 2].map((i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}</div>
      ) : confirmed.length === 0 ? (
        <EmptyState icon={<WalletIcon className="size-5" />} title="Your wallet is empty" body="Tickets you book appear here with a QR code for the door." action={<ButtonLink to="/explore">Find something to do</ButtonLink>} />
      ) : (
        <div className="space-y-10">
          <Section title="Upcoming tickets" bookings={upcoming} empty="No upcoming tickets — time to plan something." />
          <Section title="Past tickets" bookings={past} empty="Past tickets will appear here after your events." past />
        </div>
      )}
    </Page>
  );
}

function Section({ title, bookings, empty, past = false }: { title: string; bookings: Booking[]; empty: string; past?: boolean }) {
  return (
    <section>
      <h2 className="mb-4 text-2xl font-extrabold">{title}</h2>
      {bookings.length === 0 ? (
        <p className="text-muted">{empty}</p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {bookings.map((b) => (
            <li key={b.id} className="flex overflow-hidden rounded-2xl border border-line bg-surface">
              <div className={`w-28 shrink-0 sm:w-36 ${past ? 'opacity-70 grayscale-[40%]' : ''}`}>
                <EventPoster code={b.event.code} category={b.event.category} name={b.event.name} imageUrl={b.event.imageUrl} />
              </div>
              <div className="flex min-w-0 flex-1 flex-col p-4">
                <p className="truncate font-bold">{b.event.name}</p>
                <p className="text-sm text-muted">{formatEventDate(b.event.startsAt)}</p>
                <p className="text-sm text-muted">
                  {pluralize(b.tickets, 'ticket')} · {b.ticketCode}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {past ? <Badge>{b.checkedInAt ? 'Used' : 'Past'}</Badge> : <><Badge tone="success">Confirmed</Badge><Countdown startsAt={b.event.startsAt} /></>}
                </div>
                <ButtonLink to={`/tickets/${b.id}`} variant="secondary" size="sm" className="mt-3 self-start">
                  View digital ticket
                </ButtonLink>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

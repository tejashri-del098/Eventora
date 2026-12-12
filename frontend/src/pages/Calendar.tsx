import { CalendarDays, ChevronLeft, ChevronRight, List } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { Page, PageHeader } from '../components/layout/AppLayout';
import { Badge } from '../components/ui/Badge';
import { ButtonLink } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { useMyBookings } from '../hooks/bookings';
import { useUpcomingEvents } from '../hooks/events';
import { formatEventDate, formatLongDate, formatTime } from '../lib/format';
import type { EventItem } from '../lib/types';
import { zonedDayKey, zonedParts, zonedToUtc } from '../lib/timezone';
import { buildMonthGrid } from './calendarGrid';

type Entry = { event: EventItem; bookingId?: string };
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function Calendar() {
  const { data: events = [] } = useUpcomingEvents();
  const { data: bookings = [] } = useMyBookings();
  const todayKey = zonedDayKey(new Date());
  const [cursor, setCursor] = useState(() => {
    const p = zonedParts(new Date());
    return new Date(p.year, p.month - 1, 1);
  });
  const [selected, setSelected] = useState(todayKey);
  const [view, setView] = useState<'calendar' | 'list'>('calendar');

  // Every upcoming event plus anything I've booked (including past events), grouped by local day.
  const byDay = useMemo(() => {
    const booked = new Map(bookings.filter((b) => b.status === 'CONFIRMED').map((b) => [b.event.id, b]));
    const all = new Map<string, Entry>();
    for (const e of events) all.set(e.id, { event: e, bookingId: booked.get(e.id)?.id });
    for (const b of booked.values()) if (!all.has(b.event.id)) all.set(b.event.id, { event: b.event, bookingId: b.id });
    const map = new Map<string, Entry[]>();
    for (const entry of all.values()) {
      const key = zonedDayKey(new Date(entry.event.startsAt));
      map.set(key, [...(map.get(key) ?? []), entry].sort((a, b) => a.event.startsAt.localeCompare(b.event.startsAt)));
    }
    return map;
  }, [events, bookings]);

  const grid = buildMonthGrid(cursor.getFullYear(), cursor.getMonth());
  const monthLabel = cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const selectedEntries = byDay.get(selected) ?? [];
  const monthEntries = [...byDay.entries()]
    .filter(([k]) => k.startsWith(`${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}`))
    .sort(([a], [b]) => a.localeCompare(b))
    .flatMap(([, list]) => list);

  const shift = (delta: number) => setCursor((c) => new Date(c.getFullYear(), c.getMonth() + delta, 1));
  const toggle = (active: boolean) => `inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold ${active ? 'bg-brand-soft text-brand-ink' : 'border border-line bg-surface'}`;

  return (
    <Page>
      <PageHeader eyebrow="Plan your month" title="Event calendar" subtitle="See what’s happening and keep track of your bookings." />
      <div className="mb-5 flex gap-2">
        <button className={toggle(view === 'calendar')} onClick={() => setView('calendar')} aria-pressed={view === 'calendar'}>
          <CalendarDays className="size-4" /> Calendar view
        </button>
        <button className={toggle(view === 'list')} onClick={() => setView('list')} aria-pressed={view === 'list'}>
          <List className="size-4" /> List view
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Card className="p-4 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-2xl font-extrabold" aria-live="polite">{monthLabel}</h2>
            <div className="flex gap-1">
              <button onClick={() => shift(-1)} className="grid size-10 place-items-center rounded-xl border border-line hover:bg-surface-2" aria-label="Previous month">
                <ChevronLeft className="size-5" />
              </button>
              <button onClick={() => shift(1)} className="grid size-10 place-items-center rounded-xl border border-line hover:bg-surface-2" aria-label="Next month">
                <ChevronRight className="size-5" />
              </button>
            </div>
          </div>

          {view === 'calendar' ? (
            <>
              <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-muted">
                {WEEKDAYS.map((d) => <div key={d} className="py-2">{d}</div>)}
              </div>
              <div className="grid grid-cols-7 gap-1" role="grid" aria-label={monthLabel}>
                {grid.map((cell) => {
                  const entries = byDay.get(cell.key) ?? [];
                  const isSelected = cell.key === selected;
                  const isToday = cell.key === todayKey;
                  const hasBooking = entries.some((e) => e.bookingId);
                  return (
                    <button
                      key={cell.key}
                      role="gridcell"
                      aria-selected={isSelected}
                      aria-label={`${cell.date.toDateString()}${entries.length ? `, ${entries.length} event${entries.length > 1 ? 's' : ''}` : ''}`}
                      onClick={() => setSelected(cell.key)}
                      className={`relative flex aspect-square flex-col items-center justify-center rounded-xl text-sm font-semibold transition-colors sm:aspect-[4/3] ${
                        isSelected ? 'bg-brand text-white dark:text-night' : cell.inMonth ? 'hover:bg-surface-2' : 'text-muted/50 hover:bg-surface-2'
                      } ${isToday && !isSelected ? 'ring-2 ring-brand/40' : ''}`}
                    >
                      {cell.date.getDate()}
                      {entries.length > 0 && (
                        <span className="absolute bottom-1.5 flex gap-0.5" data-testid={`dots-${cell.key}`}>
                          {entries.slice(0, 3).map((e) => (
                            <span key={e.event.id} className={`size-1.5 rounded-full ${isSelected ? 'bg-white' : e.bookingId ? 'bg-brand' : 'bg-brand/35'}`} />
                          ))}
                        </span>
                      )}
                      {hasBooking && <span className="sr-only">You have tickets</span>}
                    </button>
                  );
                })}
              </div>
              <p className="mt-4 flex flex-wrap gap-4 text-xs text-muted">
                <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-brand" /> You have tickets</span>
                <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-brand/35" /> Event scheduled</span>
              </p>
            </>
          ) : monthEntries.length === 0 ? (
            <p className="py-12 text-center text-muted">Nothing scheduled in {monthLabel}.</p>
          ) : (
            <ul className="divide-y divide-line">
              {monthEntries.map((e) => <EntryRow key={e.event.id} entry={e} showDate />)}
            </ul>
          )}
        </Card>

        <div>
          <h2 className="mb-3 text-lg font-bold">{formatLongDate(zonedToUtc(selected, '12:00').toISOString())}</h2>
          {selectedEntries.length === 0 ? (
            <EmptyState title="Nothing on this day" body="Pick a day with a dot, or browse everything coming up." action={<ButtonLink to="/explore" variant="secondary">Explore events</ButtonLink>} />
          ) : (
            <ul className="space-y-3">
              {selectedEntries.map((e) => (
                <li key={e.event.id}>
                  <Card className="p-4">
                    <EntryRow entry={e} />
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Page>
  );
}

function EntryRow({ entry, showDate = false }: { entry: Entry; showDate?: boolean }) {
  const { event, bookingId } = entry;
  return (
    <div className="py-2">
      <div className="flex items-center gap-2">
        <Badge tone={bookingId ? 'success' : 'brand'}>{showDate ? formatEventDate(event.startsAt) : formatTime(event.startsAt)}</Badge>
        {bookingId && <span className="text-xs font-semibold text-success">You’re going</span>}
      </div>
      <Link to={`/events/${event.id}`} className="mt-1.5 block font-bold hover:underline">
        {event.name}
      </Link>
      <p className="text-sm text-muted">
        {event.venue}, {event.city}
      </p>
      {bookingId && (
        <Link to={`/tickets/${bookingId}`} className="mt-1 inline-block text-sm font-semibold text-brand hover:underline">
          View ticket
        </Link>
      )}
    </div>
  );
}

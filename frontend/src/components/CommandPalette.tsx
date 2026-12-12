import { CalendarDays, Compass, CornerDownLeft, Heart, Search, Ticket, Wallet } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { useUpcomingEvents } from '../hooks/events';
import { formatEventDate } from '../lib/format';

type Item = { id: string; label: string; hint: string; to: string; icon: typeof Compass };

const PAGES: Item[] = [
  { id: 'p-explore', label: 'Explore events', hint: 'Page', to: '/explore', icon: Compass },
  { id: 'p-bookings', label: 'My bookings', hint: 'Page', to: '/bookings', icon: Ticket },
  { id: 'p-wallet', label: 'My Event Wallet', hint: 'Page', to: '/wallet', icon: Wallet },
  { id: 'p-saved', label: 'Saved events', hint: 'Page', to: '/saved', icon: Heart },
  { id: 'p-calendar', label: 'Event calendar', hint: 'Page', to: '/calendar', icon: CalendarDays },
];

/** ⌘K quick-jump to any upcoming event or page. Arrow keys + Enter. */
export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { data: events = [] } = useUpcomingEvents();

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const eventItems: Item[] = events.map((e) => ({ id: e.id, label: e.name, hint: `${formatEventDate(e.startsAt)} · ${e.venue}`, to: `/events/${e.id}`, icon: Ticket }));
    const all = [...PAGES, ...eventItems];
    return (q ? all.filter((i) => `${i.label} ${i.hint}`.toLowerCase().includes(q)) : all).slice(0, 8);
  }, [events, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  if (!open) return null;

  const go = (item: Item | undefined) => {
    if (!item) return;
    navigate(item.to);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]" role="dialog" aria-modal="true" aria-label="Search">
      <div className="absolute inset-0 bg-night/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl">
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search className="size-5 text-muted" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActive((a) => Math.min(a + 1, items.length - 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActive((a) => Math.max(a - 1, 0));
              } else if (e.key === 'Enter') go(items[active]);
              else if (e.key === 'Escape') onClose();
            }}
            placeholder="Search events and pages…"
            aria-label="Search events and pages"
            className="h-14 flex-1 bg-transparent text-base outline-none placeholder:text-muted"
          />
          <kbd className="rounded-md border border-line px-1.5 text-[11px] font-semibold text-muted">Esc</kbd>
        </div>
        <ul className="max-h-[50vh] overflow-y-auto p-2" role="listbox">
          {items.length === 0 && <li className="px-3 py-8 text-center text-sm text-muted">No events or pages match “{query}”.</li>}
          {items.map((item, i) => (
            <li key={item.id} role="option" aria-selected={i === active}>
              <button
                onMouseEnter={() => setActive(i)}
                onClick={() => go(item)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left ${i === active ? 'bg-brand-soft' : ''}`}
              >
                <item.icon className="size-4 shrink-0 text-brand" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{item.label}</span>
                  <span className="block truncate text-xs text-muted">{item.hint}</span>
                </span>
                {i === active && <CornerDownLeft className="size-4 text-muted" />}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

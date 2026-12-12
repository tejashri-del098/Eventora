import { useEffect } from 'react';
import { useSearchParams } from 'react-router';
import { Select } from '../../components/ui/Field';
import { useAdminEvents } from '../../hooks/admin';
import { formatEventDate } from '../../lib/format';
import type { EventItem } from '../../lib/types';

/** Event selector synced to ?event= so admin screens are linkable. */
export function useSelectedEvent(): { events: EventItem[]; event: EventItem | undefined; select: (id: string) => void } {
  const [params, setParams] = useSearchParams();
  const { data: events = [] } = useAdminEvents({ sort: 'date' });
  const id = params.get('event');
  const upcoming = events.filter((e) => !e.hasStarted);
  const fallback = upcoming[0] ?? events[0];

  useEffect(() => {
    if (!id && fallback) setParams({ event: fallback.id }, { replace: true });
  }, [id, fallback, setParams]);

  return { events, event: events.find((e) => e.id === id) ?? fallback, select: (next) => setParams({ event: next }, { replace: true }) };
}

export function EventPicker({ events, value, onChange }: { events: EventItem[]; value?: string; onChange: (id: string) => void }) {
  return (
    <Select label="Select event" value={value ?? ''} onChange={(e) => onChange(e.target.value)} wrapperClassName="max-w-xl">
      {events.map((e) => (
        <option key={e.id} value={e.id}>
          {e.name} — {formatEventDate(e.startsAt)}
          {e.hasStarted ? ' (past)' : ''}
        </option>
      ))}
    </Select>
  );
}

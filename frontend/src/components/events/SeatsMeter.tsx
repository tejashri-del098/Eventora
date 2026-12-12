import { isLowStock } from '../../lib/eventState';
import type { EventItem } from '../../lib/types';

/** Thin capacity bar with an honest seats-left label. */
export function SeatsMeter({ event, compact = false }: { event: Pick<EventItem, 'seatsAvailable' | 'totalSeats'>; compact?: boolean }) {
  const sold = event.totalSeats - event.seatsAvailable;
  const pct = event.totalSeats ? Math.round((sold / event.totalSeats) * 100) : 0;
  const low = isLowStock(event);
  const soldOut = event.seatsAvailable <= 0;
  const color = soldOut ? 'bg-muted' : low ? 'bg-warn' : 'bg-brand';

  return (
    <div>
      <div className="h-1.5 overflow-hidden rounded-full bg-surface-2" role="meter" aria-valuemin={0} aria-valuemax={event.totalSeats} aria-valuenow={sold} aria-label="Seats sold">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
      {!compact && (
        <p className={`mt-1.5 text-xs font-semibold ${soldOut ? 'text-muted' : low ? 'text-warn' : 'text-muted'}`}>
          {soldOut ? 'Sold out' : `${event.seatsAvailable} of ${event.totalSeats} seats left`}
        </p>
      )}
    </div>
  );
}

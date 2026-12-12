import { Star } from 'lucide-react';
import { Link } from 'react-router';
import { bookingState } from '../../lib/eventState';
import { categoryLabel, formatEventDate, formatPrice } from '../../lib/format';
import type { EventItem } from '../../lib/types';
import { Badge } from '../ui/Badge';
import { EventPoster } from './EventPoster';
import { SaveButton } from './SaveButton';

type Props = { event: EventItem; saved?: boolean; now?: Date };

/** Explore grid card: poster, heart, category, title, when/where and price. */
export function EventCard({ event, saved = false, now }: Props) {
  const state = bookingState(event, now);
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-shadow hover:shadow-[0_12px_40px_-12px_rgba(79,70,229,0.35)]">
      <div className="relative aspect-[4/3] overflow-hidden">
        <EventPoster code={event.code} category={event.category} name={event.name} imageUrl={event.imageUrl} className="transition-transform duration-500 group-hover:scale-[1.03]" />
        <div className="absolute right-3 top-3 z-10">
          <SaveButton eventId={event.id} eventName={event.name} saved={saved} />
        </div>
        <div className="absolute bottom-3 left-3 flex gap-1.5">
          {!state.bookable && state.label !== 'Book tickets' && <Badge tone="neutral" className="bg-white/95 text-ink dark:bg-white/95 dark:text-[#15122e]">{state.label}</Badge>}
          {state.urgency && <Badge tone="warn" className="bg-amber-100 text-amber-800 dark:bg-amber-100 dark:text-amber-800">{state.urgency}</Badge>}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-bold uppercase tracking-wide text-brand">{categoryLabel(event.category)}</p>
        <h3 className="mt-1 text-lg font-bold leading-snug">
          <Link to={`/events/${event.id}`} className="after:absolute after:inset-0 focus:outline-none">
            {event.name}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-muted">{formatEventDate(event.startsAt)}</p>
        <p className="text-sm text-muted">
          {event.venue}, {event.city}
        </p>
        <div className="mt-auto flex items-end justify-between pt-4">
          <span className="text-sm text-muted">
            {event.reviewCount > 0 && (
              <span className="inline-flex items-center gap-1 font-semibold text-ink">
                <Star className="size-3.5 fill-amber-400 text-amber-400" /> {event.averageRating}
              </span>
            )}
          </span>
          <p className="text-sm text-muted">
            From <span className="text-xl font-extrabold text-ink">{formatPrice(event.price)}</span>
          </p>
        </div>
      </div>
    </article>
  );
}

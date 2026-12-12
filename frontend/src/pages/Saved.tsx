import { Heart } from 'lucide-react';
import { EventCard } from '../components/events/EventCard';
import { Page, PageHeader } from '../components/layout/AppLayout';
import { ButtonLink } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { EventCardSkeleton } from '../components/ui/Skeleton';
import { useSaved } from '../hooks/events';

export function Saved() {
  const { data, isLoading } = useSaved();
  const upcoming = (data ?? []).filter((e) => !e.hasStarted);
  const past = (data ?? []).filter((e) => e.hasStarted);

  return (
    <Page>
      <PageHeader eyebrow="Your shortlist" title="Saved events" subtitle="Keep the events you love in one place." />
      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3].map((i) => <EventCardSkeleton key={i} />)}</div>
      ) : !data?.length ? (
        <EmptyState
          icon={<Heart className="size-5" />}
          title="Nothing saved yet"
          body="Tap the heart on any event to keep it in your shortlist."
          action={<ButtonLink to="/explore">Explore events</ButtonLink>}
        />
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {upcoming.map((e) => <EventCard key={e.id} event={e} saved />)}
          </div>
          {past.length > 0 && (
            <>
              <h2 className="mb-4 mt-12 text-xl font-extrabold text-muted">Already happened</h2>
              <div className="grid gap-5 opacity-80 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {past.map((e) => <EventCard key={e.id} event={e} saved />)}
              </div>
            </>
          )}
        </>
      )}
    </Page>
  );
}

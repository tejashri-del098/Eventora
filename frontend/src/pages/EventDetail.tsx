import { BellRing, CalendarPlus, ChevronRight, Clock, MapPin, MessageSquareQuote, Pencil } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router';
import { BookButton } from '../components/events/BookButton';
import { EventPoster } from '../components/events/EventPoster';
import { RatingStars, StarInput } from '../components/events/RatingStars';
import { SaveButton } from '../components/events/SaveButton';
import { SeatsMeter } from '../components/events/SeatsMeter';
import { Page } from '../components/layout/AppLayout';
import { Badge } from '../components/ui/Badge';
import { Button, ButtonLink } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { Textarea } from '../components/ui/Field';
import { Skeleton } from '../components/ui/Skeleton';
import { useToast } from '../components/ui/Toast';
import { useEvent, useWaitlist } from '../hooks/events';
import { useCreateReview, useReviews } from '../hooks/reviews';
import { ApiError } from '../lib/api';
import { useAuth } from '../lib/auth';
import { bookingState } from '../lib/eventState';
import { categoryLabel, formatLongDate, formatPrice, formatTimeWithZone, timeAgo } from '../lib/format';
import { downloadIcs } from '../lib/ics';
import type { EventDetail as EventDetailType } from '../lib/types';

export function EventDetail() {
  const { id } = useParams();
  const { data: event, isLoading, error } = useEvent(id);

  if (isLoading) return <DetailSkeleton />;
  if (error || !event) {
    return (
      <Page>
        <EmptyState title="Event not found" body="It may have been removed or unpublished." action={<ButtonLink to="/explore">Back to Explore</ButtonLink>} />
      </Page>
    );
  }

  const tagline = event.description.split(/(?<=\.)\s/)[0];

  return (
    <Page>
      <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1 text-sm text-muted">
        <Link to="/explore" className="hover:text-ink">
          Explore
        </Link>
        <ChevronRight className="size-4" />
        <Link to={`/explore?category=${event.category}`} className="hover:text-ink">
          {categoryLabel(event.category)}
        </Link>
        <ChevronRight className="size-4" />
        <span className="truncate text-ink">{event.name}</span>
      </nav>

      <div className="relative aspect-[16/9] overflow-hidden rounded-3xl sm:aspect-[2/1] lg:aspect-[5/2]">
        <EventPoster code={event.code} category={event.category} name={event.name} imageUrl={event.imageUrl} />
        {event.status === 'DRAFT' && <Badge tone="warn" className="absolute left-4 top-4">Draft — only admins can see this</Badge>}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand">
            {categoryLabel(event.category)} · {event.city}
          </p>
          <h1 className="mt-2 text-4xl font-extrabold leading-tight sm:text-5xl">{event.name}</h1>
          {tagline && tagline !== event.description && <p className="mt-3 text-lg text-muted">{tagline}</p>}
          {event.reviewCount > 0 && (
            <a href="#reviews" className="mt-3 inline-flex items-center gap-2 text-sm font-semibold">
              <RatingStars value={event.averageRating ?? 0} /> {event.averageRating} · {event.reviewCount} verified ratings
            </a>
          )}

          <dl className="mt-8 grid gap-4 sm:grid-cols-2">
            <Fact icon={<Clock className="size-5" />} label="When" value={`${formatLongDate(event.startsAt)}`} sub={`${formatTimeWithZone(event.startsAt)} · New York time`} />
            <Fact icon={<MapPin className="size-5" />} label="Where" value={event.venue} sub={event.city} />
          </dl>

          <h2 className="mt-10 text-2xl font-extrabold">About this event</h2>
          <p className="mt-3 max-w-[70ch] whitespace-pre-line text-[17px] leading-relaxed text-muted">{event.description || 'Details coming soon.'}</p>
          <p className="mt-4 text-sm text-muted">Event code {event.code}</p>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <BookingCard event={event} />
        </aside>
      </div>

      <Reviews event={event} />
    </Page>
  );
}

function Fact({ icon, label, value, sub }: { icon: React.ReactNode; label: string; value: string; sub: string }) {
  return (
    <div className="flex gap-3 rounded-2xl border border-line bg-surface p-4">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand-ink">{icon}</span>
      <div>
        <dt className="text-xs font-bold uppercase tracking-wide text-muted">{label}</dt>
        <dd className="font-bold">{value}</dd>
        <dd className="text-sm text-muted">{sub}</dd>
      </div>
    </div>
  );
}

function BookingCard({ event }: { event: EventDetailType }) {
  const state = bookingState(event);
  const waitlist = useWaitlist();
  const toast = useToast();

  const toggleWaitlist = () =>
    waitlist.mutate(
      { id: event.id, join: !event.onWaitlist },
      {
        onSuccess: (res) =>
          toast.success(event.onWaitlist ? 'You left the waitlist' : `You’re #${res?.position ?? ''} on the waitlist. We’ll notify you if seats open up.`),
        onError: (err) => toast.error(err.message),
      },
    );

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-center justify-between">
        {event.hasStarted ? (
          <Badge>Event started</Badge>
        ) : event.isSoldOut ? (
          <Badge tone="danger">Sold out</Badge>
        ) : state.urgency ? (
          <Badge tone="warn">{state.urgency}</Badge>
        ) : (
          <Badge tone="success">{event.seatsAvailable} seats available</Badge>
        )}
      </div>
      <p className="mt-4 text-3xl font-extrabold">
        {formatPrice(event.price)} <span className="text-base font-semibold text-muted">{event.price > 0 ? 'per person' : ''}</span>
      </p>
      <p className="mt-1 text-sm text-muted">General admission · No booking fees</p>
      <div className="mt-4">
        <SeatsMeter event={event} />
      </div>

      <div className="mt-5 grid gap-2.5">
        <BookButton event={event} size="lg" className="w-full" />
        {event.isSoldOut && !event.hasStarted && (
          <Button variant={event.onWaitlist ? 'secondary' : 'soft'} size="lg" className="w-full" loading={waitlist.isPending} onClick={toggleWaitlist}>
            <BellRing className="size-4" />
            {event.onWaitlist ? 'Leave waitlist' : 'Join waitlist'}
          </Button>
        )}
        <SaveButton eventId={event.id} eventName={event.name} saved={event.isSaved} variant="full" />
        <Button
          variant="ghost"
          className="w-full"
          onClick={() =>
            downloadIcs(
              { uid: event.id, title: event.name, start: new Date(event.startsAt), location: `${event.venue}, ${event.city}`, description: event.description },
              `${event.code.toLowerCase()}.ics`,
            )
          }
        >
          <CalendarPlus className="size-4" /> Add to calendar
        </Button>
      </div>
      {event.onWaitlist && <p className="mt-3 text-sm text-muted">You’re on the waitlist. Joining doesn’t reserve a ticket — we’ll notify you when seats open.</p>}
    </Card>
  );
}

function Reviews({ event }: { event: EventDetailType }) {
  const { data } = useReviews(event.id);
  const { user } = useAuth();
  if (!data) return null;
  if (data.count === 0 && !event.canReview) {
    return event.hasStarted ? (
      <section id="reviews" className="mt-14">
        <h2 className="text-2xl font-extrabold">Reviews & ratings</h2>
        <p className="mt-2 text-muted">No reviews yet. Attendees can rate this event once it has started.</p>
      </section>
    ) : null;
  }

  return (
    <section id="reviews" className="mt-14 grid gap-6 lg:grid-cols-[340px_1fr]">
      <div className="space-y-4">
        <h2 className="text-2xl font-extrabold">Reviews & ratings</h2>
        <Card className="p-5">
          <p className="text-5xl font-extrabold">
            {data.average ?? '–'}
            <span className="text-2xl text-muted"> / 5</span>
          </p>
          <div className="mt-2 flex items-center gap-2 text-sm text-muted">
            <RatingStars value={data.average ?? 0} /> {data.count} verified ratings
          </div>
          <div className="mt-4 space-y-1.5">
            {([5, 4, 3, 2, 1] as const).map((star) => {
              const n = data.distribution[String(star) as '1'];
              return (
                <div key={star} className="flex items-center gap-2 text-sm">
                  <span className="w-6 font-semibold">{star}★</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2">
                    <div className="h-full rounded-full bg-brand" style={{ width: `${data.count ? (n / data.count) * 100 : 0}%` }} />
                  </div>
                  <span className="w-6 text-right text-muted">{n}</span>
                </div>
              );
            })}
          </div>
        </Card>
        {event.canReview && user && <ReviewForm eventId={event.id} />}
        {event.myReview && (
          <Card className="p-5">
            <Badge tone="success">Your review</Badge>
            <div className="mt-2">
              <RatingStars value={event.myReview.rating} />
            </div>
            {event.myReview.comment && <p className="mt-2 text-muted">{event.myReview.comment}</p>}
          </Card>
        )}
      </div>
      <ul className="space-y-3 lg:pt-12">
        {data.items.map((r) => (
          <li key={r.id}>
            <Card className="p-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="grid size-9 place-items-center rounded-full bg-brand-soft text-sm font-bold text-brand-ink">{r.author.name.slice(0, 1)}</span>
                  <div>
                    <p className="font-semibold">{r.author.name}</p>
                    <RatingStars value={r.rating} />
                  </div>
                </div>
                <span className="text-xs text-muted">{timeAgo(r.createdAt)}</span>
              </div>
              {r.comment && <p className="mt-3 text-muted">{r.comment}</p>}
            </Card>
          </li>
        ))}
        {data.items.length === 0 && (
          <EmptyState icon={<MessageSquareQuote className="size-5" />} title="Be the first to review" body="Tell other people what this event was like." />
        )}
      </ul>
    </section>
  );
}

function ReviewForm({ eventId }: { eventId: string }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [error, setError] = useState<string | null>(null);
  const create = useCreateReview(eventId);
  const toast = useToast();

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!rating) return setError('Choose a star rating first.');
    create.mutate(
      { rating, comment },
      {
        onSuccess: () => toast.success('Thanks — your review is live.'),
        onError: (err) => setError(err instanceof ApiError ? err.message : 'Could not submit your review.'),
      },
    );
  };

  return (
    <Card className="p-5">
      <Badge tone="success">Verified completed booking</Badge>
      <h3 className="mt-3 flex items-center gap-2 text-lg font-bold">
        <Pencil className="size-4" /> Write a review
      </h3>
      <form onSubmit={onSubmit} className="mt-4 space-y-4">
        <div>
          <p className="mb-1.5 text-sm font-semibold">Your rating</p>
          <StarInput
            value={rating}
            onChange={(n) => {
              setRating(n);
              setError(null);
            }}
          />
        </div>
        <Textarea label="Your review" placeholder="What stood out to you?" value={comment} maxLength={1000} onChange={(e) => setComment(e.target.value)} />
        {error && <p className="text-sm font-medium text-danger">{error}</p>}
        <Button type="submit" className="w-full" loading={create.isPending}>
          Submit review
        </Button>
      </form>
    </Card>
  );
}

function DetailSkeleton() {
  return (
    <Page>
      <Skeleton className="h-4 w-60" />
      <Skeleton className="mt-4 aspect-[21/8] rounded-3xl" />
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-4">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-12 w-3/4" />
          <Skeleton className="h-24" />
        </div>
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    </Page>
  );
}

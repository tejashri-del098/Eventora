import { MapPin, Search, SlidersHorizontal, Sparkles, TrendingUp, X } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router';
import { EventCard } from '../components/events/EventCard';
import { Page, PageHeader } from '../components/layout/AppLayout';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { EventCardSkeleton } from '../components/ui/Skeleton';
import { useRecommended, useSavedIds, useSearchEvents, useTrending, type SearchParams } from '../hooks/events';
import { categoryLabel, pluralize } from '../lib/format';
import { dateRangeFor, type DatePreset } from '../lib/dateRanges';
import { CATEGORIES, type EventItem } from '../lib/types';

type PricePreset = 'any' | 'under25' | '25to50' | 'over50' | 'free';

const PRICE_PRESETS: Record<Exclude<PricePreset, 'any'>, { label: string; min?: number; max?: number }> = {
  free: { label: 'Free', min: 0, max: 0 },
  under25: { label: 'Under $25', max: 25 },
  '25to50': { label: '$25 – $50', min: 25, max: 50 },
  over50: { label: '$50+', min: 50 },
};

export function Explore() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const venue = params.get('venue') ?? '';
  const category = params.get('category') ?? '';
  const date = (params.get('date') as DatePreset) || 'any';
  const price = (params.get('price') as PricePreset) || 'any';
  const sort = (params.get('sort') as SearchParams['sort']) || 'date';
  const customFrom = params.get('from') ?? '';
  const customTo = params.get('to') ?? '';

  const [draftQ, setDraftQ] = useState(q);
  const [draftVenue, setDraftVenue] = useState(venue);
  const [showFilters, setShowFilters] = useState(false);

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === '' || v === 'any') next.delete(k);
      else next.set(k, v);
    }
    setParams(next, { replace: true });
  };

  const search: SearchParams = useMemo(() => {
    const range = dateRangeFor(date, new Date(), { from: customFrom || undefined, to: customTo || undefined });
    const p = price !== 'any' ? PRICE_PRESETS[price] : undefined;
    return { q: q || undefined, venue: venue || undefined, category: category || undefined, sort, ...range, minPrice: p?.min, maxPrice: p?.max };
  }, [q, venue, category, date, price, sort, customFrom, customTo]);

  const filtersActive = Boolean(q || venue || category || date !== 'any' || price !== 'any');
  const results = useSearchEvents(search);
  const { data: savedIds = [] } = useSavedIds();
  const saved = new Set(savedIds);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    update({ q: draftQ.trim(), venue: draftVenue.trim() });
  };

  const reset = () => {
    setDraftQ('');
    setDraftVenue('');
    setParams(new URLSearchParams(), { replace: true });
  };

  const chip = (active: boolean) =>
    `h-10 shrink-0 rounded-xl px-4 text-sm font-semibold transition-colors ${active ? 'bg-brand-soft text-brand-ink' : 'border border-line bg-surface text-ink hover:bg-surface-2'}`;

  return (
    <Page>
      <PageHeader eyebrow="Discover New York" title="Explore events" subtitle="Find your next night out, weekend plan, or new favorite thing." />

      <form onSubmit={onSubmit} className="rounded-2xl border border-line bg-surface p-4 sm:p-5" role="search">
        <div className="grid gap-3 md:grid-cols-[1.4fr_1fr_auto]">
          <label className="relative block">
            <span className="mb-1.5 block text-sm font-semibold">Search events</span>
            <Search className="pointer-events-none absolute bottom-3.5 left-3.5 size-5 text-muted" />
            <input value={draftQ} onChange={(e) => setDraftQ(e.target.value)} placeholder="Artist, event or keyword" className="h-12 w-full rounded-xl border border-line bg-surface pl-11 pr-3 outline-none focus:border-brand focus:ring-4 focus:ring-brand/15" />
          </label>
          <label className="relative block">
            <span className="mb-1.5 block text-sm font-semibold">Location or venue</span>
            <MapPin className="pointer-events-none absolute bottom-3.5 left-3.5 size-5 text-muted" />
            <input value={draftVenue} onChange={(e) => setDraftVenue(e.target.value)} placeholder="Brooklyn, Lightbox Gallery…" className="h-12 w-full rounded-xl border border-line bg-surface pl-11 pr-3 outline-none focus:border-brand focus:ring-4 focus:ring-brand/15" />
          </label>
          <div className="flex items-end gap-2">
            <Button type="submit" size="lg" className="flex-1 md:flex-none">
              Search
            </Button>
            <Button variant="secondary" size="lg" className="md:hidden" onClick={() => setShowFilters((s) => !s)} aria-expanded={showFilters}>
              <SlidersHorizontal className="size-4" />
            </Button>
          </div>
        </div>

        <div className={`${showFilters ? 'block' : 'hidden'} mt-4 space-y-3 md:block`}>
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" aria-label="Category">
            <button type="button" className={chip(!category)} onClick={() => update({ category: null })}>
              All categories
            </button>
            {CATEGORIES.filter((c) => c !== 'other').map((c) => (
              <button type="button" key={c} className={chip(category === c)} onClick={() => update({ category: category === c ? null : c })} aria-pressed={category === c}>
                {categoryLabel(c)}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ['tonight', 'Tonight'],
                ['weekend', 'This weekend'],
                ['month', 'Next 30 days'],
                ['custom', 'Pick dates'],
              ] as const
            ).map(([value, label]) => (
              <button type="button" key={value} className={chip(date === value)} aria-pressed={date === value} onClick={() => update({ date: date === value ? null : value, from: null, to: null })}>
                {label}
              </button>
            ))}
            <span className="mx-1 hidden h-6 w-px bg-line sm:block" />
            {(Object.keys(PRICE_PRESETS) as Exclude<PricePreset, 'any'>[]).map((key) => (
              <button type="button" key={key} className={chip(price === key)} aria-pressed={price === key} onClick={() => update({ price: price === key ? null : key })}>
                {PRICE_PRESETS[key].label}
              </button>
            ))}
            {filtersActive && (
              <button type="button" onClick={reset} className="ml-auto inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-muted hover:text-ink">
                <X className="size-4" /> Reset filters
              </button>
            )}
          </div>
          {date === 'custom' && (
            <div className="flex flex-wrap items-end gap-3">
              <label className="text-sm font-semibold">
                From
                <input type="date" value={customFrom} onChange={(e) => update({ from: e.target.value })} className="mt-1 block h-11 rounded-xl border border-line bg-surface px-3 font-normal" />
              </label>
              <label className="text-sm font-semibold">
                To
                <input type="date" value={customTo} min={customFrom || undefined} onChange={(e) => update({ to: e.target.value })} className="mt-1 block h-11 rounded-xl border border-line bg-surface px-3 font-normal" />
              </label>
            </div>
          )}
        </div>
      </form>

      {!filtersActive && <DiscoveryRows saved={saved} />}

      <section className="mt-10" aria-live="polite">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold">{filtersActive ? (results.data ? `${pluralize(results.data.length, 'event')} found` : 'Searching…') : 'All upcoming events'}</h2>
          <label className="flex items-center gap-2 text-sm font-semibold text-muted">
            Sort
            <select value={sort} onChange={(e) => update({ sort: e.target.value === 'date' ? null : e.target.value })} className="h-10 rounded-xl border border-line bg-surface px-3 font-semibold text-ink">
              <option value="date">Soonest first</option>
              <option value="popularity">Most popular</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
            </select>
          </label>
        </div>

        {results.isError ? (
          <EmptyState title="Couldn’t load events" body={results.error.message} action={<Button onClick={() => results.refetch()}>Try again</Button>} />
        ) : results.isLoading ? (
          <Grid>{Array.from({ length: 8 }, (_, i) => <EventCardSkeleton key={i} />)}</Grid>
        ) : results.data && results.data.length === 0 ? (
          <EmptyState
            icon={<Search className="size-5" />}
            title="No events match those filters"
            body="Try a different date or price range, or clear the filters to see everything coming up."
            action={<Button variant="secondary" onClick={reset}>Reset filters</Button>}
          />
        ) : (
          <Grid>
            {results.data?.map((e) => (
              <EventCard key={e.id} event={e} saved={saved.has(e.id)} />
            ))}
          </Grid>
        )}
      </section>
    </Page>
  );
}

function Grid({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{children}</div>;
}

function DiscoveryRows({ saved }: { saved: Set<string> }) {
  const recommended = useRecommended();
  const trending = useTrending();
  return (
    <>
      <Row icon={<Sparkles className="size-5" />} title="Recommended for you" subtitle={recommended.data?.reason} events={recommended.data?.events} loading={recommended.isLoading} saved={saved} />
      <Row icon={<TrendingUp className="size-5" />} title="Trending this week" subtitle="Most tickets sold right now" events={trending.data} loading={trending.isLoading} saved={saved} />
    </>
  );
}

function Row({ icon, title, subtitle, events, loading, saved }: { icon: React.ReactNode; title: string; subtitle?: string; events?: EventItem[]; loading: boolean; saved: Set<string> }) {
  if (!loading && (!events || events.length === 0)) return null;
  return (
    <section className="mt-10">
      <div className="mb-4 flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand-ink">{icon}</span>
        <div>
          <h2 className="text-xl font-extrabold">{title}</h2>
          {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
        </div>
      </div>
      <div className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6">
        {loading
          ? Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="w-72 shrink-0">
                <EventCardSkeleton />
              </div>
            ))
          : events!.map((e) => (
              <div key={e.id} className="w-72 shrink-0 snap-start">
                <EventCard event={e} saved={saved.has(e.id)} />
              </div>
            ))}
      </div>
    </section>
  );
}

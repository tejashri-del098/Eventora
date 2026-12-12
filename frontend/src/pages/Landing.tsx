import { Search } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { EventPoster } from '../components/events/EventPoster';
import { Button, ButtonLink } from '../components/ui/Button';
import { useAuth } from '../lib/auth';
import { categoryLabel } from '../lib/format';

const SHOWCASE = [
  { code: 'SHOW-MUSIC', category: 'concert' },
  { code: 'SHOW-FOOD', category: 'food' },
  { code: 'SHOW-ARTS1', category: 'arts' },
  { code: 'SHOW-COMEDY', category: 'comedy' },
  { code: 'SHOW-TALKS', category: 'conference' },
  { code: 'SHOW-STAGE', category: 'theatre' },
  { code: 'SHOW-RUN', category: 'sports' },
  { code: 'SHOW-FEST2', category: 'festival' },
];

export function Landing() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [q, setQ] = useState('');

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    const target = `/explore${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`;
    navigate(user ? target : '/login', { state: { from: target } });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
      <section className="relative overflow-hidden rounded-[28px] bg-night px-6 py-14 text-white sm:px-12 sm:py-20">
        <div className="pointer-events-none absolute -right-24 -top-24 hidden h-[130%] w-[55%] rotate-6 grid-cols-2 gap-3 opacity-90 md:grid" aria-hidden="true">
          {SHOWCASE.slice(0, 6).map((p, i) => (
            <div key={p.code} className={`overflow-hidden rounded-2xl ${i % 2 ? 'translate-y-10' : ''}`}>
              <EventPoster code={p.code} category={p.category} name="" />
            </div>
          ))}
        </div>
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-2/3 bg-gradient-to-r from-night via-night/70 to-transparent md:block" aria-hidden="true" />

        <div className="relative max-w-xl">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm font-medium text-indigo-100">
            <span className="size-1.5 rounded-full bg-emerald-400" /> New events added every week in New York
          </p>
          <h1 className="mt-6 text-5xl font-extrabold leading-[0.95] sm:text-7xl">
            Go out.
            <br />
            <span className="text-indigo-300">Feel more.</span>
          </h1>
          <p className="mt-5 max-w-md text-lg text-indigo-100/90">
            Concerts, talks, food markets and late shows — find the events that make your city feel like yours, and keep every ticket in one place.
          </p>
          <form onSubmit={onSearch} className="mt-8 flex max-w-lg items-center gap-2 rounded-2xl bg-white p-2 shadow-2xl" role="search">
            <Search className="ml-2 size-5 shrink-0 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search artist, event or venue"
              aria-label="Search events"
              className="h-11 min-w-0 flex-1 bg-transparent text-[15px] text-slate-900 outline-none placeholder:text-slate-400"
            />
            <Button type="submit" className="dark:text-white">
              Search
            </Button>
          </form>
          {!user && (
            <p className="mt-5 text-sm text-indigo-100/80">
              New here?{' '}
              <Link to="/register" className="font-semibold text-white underline underline-offset-4">
                Create a free account
              </Link>{' '}
              to book and save events.
            </p>
          )}
        </div>
      </section>

      <section className="mt-14">
        <h2 className="text-2xl font-extrabold">Find your thing</h2>
        <p className="mt-1 text-muted">Pick a scene to start exploring.</p>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {SHOWCASE.map((p) => (
            <Link
              key={p.code}
              to={`/explore?category=${p.category}`}
              className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-line"
            >
              <EventPoster code={p.code} category={p.category} name={categoryLabel(p.category)} className="transition-transform duration-500 group-hover:scale-105" />
              <span className="absolute bottom-3 left-3 rounded-lg bg-white/95 px-2.5 py-1 text-sm font-bold text-slate-900">{categoryLabel(p.category)}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-14 grid gap-4 md:grid-cols-3">
        {[
          ['Book in two taps', 'Pick how many tickets you need and confirm. No booking fees, ever.'],
          ['Tickets in your wallet', 'Every booking gets a QR code you can show at the door or save as a PDF.'],
          ['Never miss a drop', 'Join the waitlist for sold-out events and we’ll tell you the moment seats open up.'],
        ].map(([title, body]) => (
          <div key={title} className="rounded-2xl border border-line bg-surface p-6">
            <h3 className="text-lg font-bold">{title}</h3>
            <p className="mt-1.5 text-muted">{body}</p>
          </div>
        ))}
      </section>

      {!user && (
        <section className="mt-14 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-brand-soft px-6 py-8 sm:px-10">
          <div>
            <h2 className="text-2xl font-extrabold text-brand-ink">Your next night out is a few clicks away.</h2>
            <p className="mt-1 text-brand-ink/80">Sign up free to see every event and start booking.</p>
          </div>
          <ButtonLink to="/register" size="lg">
            Create account
          </ButtonLink>
        </section>
      )}
    </div>
  );
}

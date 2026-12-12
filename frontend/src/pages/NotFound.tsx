import { ButtonLink } from '../components/ui/Button';

export function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <p className="text-6xl font-extrabold text-brand">404</p>
      <h1 className="mt-4 text-3xl font-extrabold">This page has left the party.</h1>
      <p className="mt-2 text-muted">The link may be old, or the event may have been removed.</p>
      <ButtonLink to="/explore" className="mt-8">
        Back to Explore
      </ButtonLink>
    </div>
  );
}

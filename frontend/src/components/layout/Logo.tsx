import { Sparkle } from 'lucide-react';
import { Link } from 'react-router';

export function Logo({ to = '/', inverted = false }: { to?: string; inverted?: boolean }) {
  return (
    <Link to={to} className="flex items-center gap-2.5" aria-label="Eventora home">
      <span className="grid size-9 place-items-center rounded-xl bg-brand text-white dark:text-night">
        <Sparkle className="size-5 fill-current" />
      </span>
      <span className={`text-lg font-extrabold tracking-tight ${inverted ? 'text-white' : 'text-ink'}`}>EVENTORA</span>
    </Link>
  );
}

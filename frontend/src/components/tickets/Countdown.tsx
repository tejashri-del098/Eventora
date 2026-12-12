import { Clock } from 'lucide-react';
import { useEffect, useState } from 'react';
import { countdown } from '../../lib/format';

/** Live "Starts in 2d 4h" label, refreshed every minute. */
export function Countdown({ startsAt }: { startsAt: string }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-ink">
      <Clock className="size-3.5" />
      {countdown(startsAt, now)}
    </span>
  );
}

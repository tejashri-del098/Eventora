import { Star } from 'lucide-react';
import { useState } from 'react';

export function RatingStars({ value, size = 'sm' }: { value: number; size?: 'sm' | 'md' }) {
  const cls = size === 'sm' ? 'size-3.5' : 'size-5';
  return (
    <span className="inline-flex items-center gap-0.5 text-amber-500" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={`${cls} ${n <= Math.round(value) ? 'fill-current' : 'opacity-30'}`} />
      ))}
    </span>
  );
}

/** Keyboard-accessible 1–5 star picker (radio group). */
export function StarInput({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const [hover, setHover] = useState(0);
  const labels = ['Poor', 'Fair', 'Good', 'Great', 'Unforgettable'];
  return (
    <div>
      <div className="flex gap-1.5" role="radiogroup" aria-label="Your rating" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} star${n > 1 ? 's' : ''}`}
            onMouseEnter={() => setHover(n)}
            onClick={() => onChange(n)}
            className={`grid size-11 place-items-center rounded-xl border transition-colors ${
              n <= (hover || value) ? 'border-amber-400 bg-amber-50 text-amber-500 dark:bg-amber-500/10' : 'border-line bg-surface text-muted'
            }`}
          >
            <Star className={`size-5 ${n <= (hover || value) ? 'fill-current' : ''}`} />
          </button>
        ))}
      </div>
      <p className="mt-1.5 h-5 text-sm text-muted">{labels[(hover || value) - 1] ?? ''}</p>
    </div>
  );
}

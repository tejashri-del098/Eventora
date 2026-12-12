import { Minus, Plus } from 'lucide-react';

type Props = { value: number; min?: number; max: number; onChange: (value: number) => void; disabled?: boolean; label?: string };

/** − [ 2 ] + control. Clamps to [min, max] whether you click or type. */
export function QuantityStepper({ value, min = 1, max, onChange, disabled, label = 'Quantity' }: Props) {
  const clamp = (n: number) => Math.max(min, Math.min(max, Math.floor(n)));
  const btn =
    'grid size-10 place-items-center rounded-xl border border-line bg-surface text-ink transition-colors hover:bg-surface-2 disabled:opacity-40 disabled:cursor-not-allowed';
  return (
    <div className="inline-flex items-center gap-2" role="group" aria-label={label}>
      <button type="button" className={btn} onClick={() => onChange(clamp(value - 1))} disabled={disabled || value <= min} aria-label="Decrease quantity">
        <Minus className="size-4" />
      </button>
      <input
        type="number"
        inputMode="numeric"
        aria-label={label}
        className="h-10 w-14 rounded-xl border border-line bg-surface text-center text-base font-bold text-ink outline-none focus:border-brand [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
        value={value}
        min={min}
        max={max}
        disabled={disabled}
        onChange={(e) => {
          const n = Number(e.target.value);
          if (e.target.value !== '' && Number.isFinite(n)) onChange(clamp(n));
        }}
      />
      <button type="button" className={btn} onClick={() => onChange(clamp(value + 1))} disabled={disabled || value >= max} aria-label="Increase quantity">
        <Plus className="size-4" />
      </button>
    </div>
  );
}

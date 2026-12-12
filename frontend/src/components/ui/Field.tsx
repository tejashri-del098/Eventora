import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';

const control =
  'w-full rounded-xl border bg-surface px-3.5 text-[15px] text-ink placeholder:text-muted/70 outline-none transition-colors focus:border-brand focus:ring-4 focus:ring-brand/15 disabled:opacity-60';

type FieldShellProps = { label: ReactNode; error?: string; hint?: ReactNode; id: string; children: ReactNode; className?: string };

function FieldShell({ label, error, hint, id, children, className = '' }: FieldShellProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-ink">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-msg`} role="alert" className="mt-1.5 text-sm font-medium text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-msg`} className="mt-1.5 text-sm text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

type InputProps = InputHTMLAttributes<HTMLInputElement> & { label: ReactNode; error?: string; hint?: ReactNode; wrapperClassName?: string };

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({ label, error, hint, id, className = '', wrapperClassName, ...rest }, ref) {
  const auto = useId();
  const inputId = id ?? auto;
  return (
    <FieldShell label={label} error={error} hint={hint} id={inputId} className={wrapperClassName}>
      <input
        ref={ref}
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? `${inputId}-msg` : undefined}
        className={`${control} h-12 ${error ? 'border-danger' : 'border-line'} ${className}`}
        {...rest}
      />
    </FieldShell>
  );
});

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { label: ReactNode; error?: string; hint?: ReactNode; wrapperClassName?: string };

export function Textarea({ label, error, hint, id, className = '', wrapperClassName, ...rest }: TextareaProps) {
  const auto = useId();
  const inputId = id ?? auto;
  return (
    <FieldShell label={label} error={error} hint={hint} id={inputId} className={wrapperClassName}>
      <textarea
        id={inputId}
        aria-invalid={error ? true : undefined}
        className={`${control} min-h-28 py-3 ${error ? 'border-danger' : 'border-line'} ${className}`}
        {...rest}
      />
    </FieldShell>
  );
}

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & { label: ReactNode; error?: string; wrapperClassName?: string };

export function Select({ label, error, id, className = '', wrapperClassName, children, ...rest }: SelectProps) {
  const auto = useId();
  const inputId = id ?? auto;
  return (
    <FieldShell label={label} error={error} id={inputId} className={wrapperClassName}>
      <select id={inputId} aria-invalid={error ? true : undefined} className={`${control} h-12 ${error ? 'border-danger' : 'border-line'} ${className}`} {...rest}>
        {children}
      </select>
    </FieldShell>
  );
}

'use client';

import { useId, useState, type ReactNode } from 'react';

import { cn } from '@/lib/cn';

/**
 * An input with a visible label (standards UI-14, UI-60).
 *
 * The label always shows; a placeholder is not a label. `border-strong` is the edge, because
 * `border` at 1.3:1 is too faint to find.
 */
export type InputProps = {
  readonly label: string;
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly placeholder?: string;
  readonly hint?: string;
  readonly error?: string;
  readonly type?: 'text' | 'search' | 'number' | 'date';
  readonly className?: string;
  /** Rendered between the label and the field, e.g. a status or a unit. */
  readonly aside?: ReactNode;
};

export function Input({
  label,
  value,
  onChange,
  placeholder,
  hint,
  error,
  type = 'text',
  className,
  aside,
}: InputProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-foreground">
          {label}
        </label>
        {aside}
      </div>
      <input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error === undefined ? undefined : true}
        aria-describedby={cn(hint === undefined ? undefined : hintId, error === undefined ? undefined : errorId)}
        className={cn(
          'w-full rounded-md border bg-surface px-3 py-2 text-sm text-foreground',
          'border-border-strong placeholder:text-foreground-muted',
          'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus',
          error === undefined ? '' : 'border-l-2 border-l-danger',
        )}
      />
      {hint === undefined ? null : (
        <p id={hintId} className="text-sm text-foreground-muted">
          {hint}
        </p>
      )}
      {error === undefined ? null : (
        <p id={errorId} className="text-sm font-medium text-foreground">
          {error}
        </p>
      )}
    </div>
  );
}

export type SelectOption<TValue extends string> = {
  readonly value: TValue;
  readonly label: string;
};

export type SelectProps<TValue extends string> = {
  readonly label: string;
  readonly value: TValue | '';
  readonly options: readonly SelectOption<TValue>[];
  readonly onChange: (value: TValue | '') => void;
  readonly emptyLabel?: string;
  readonly hint?: string;
  readonly error?: string;
  readonly className?: string;
};

/** A select with a visible label and a first option that means "no filter" (UI-14). */
export function Select<TValue extends string>({
  label,
  value,
  options,
  onChange,
  emptyLabel = '',
  hint,
  error,
  className,
}: SelectProps<TValue>) {
  const id = useId();
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value as TValue | '')}
        aria-invalid={error === undefined ? undefined : true}
        className={cn(
          'w-full rounded-md border bg-surface px-3 py-2 text-sm text-foreground',
          'border-border-strong',
          'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus',
        )}
      >
        <option value="">{emptyLabel}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {hint === undefined ? null : <p className="text-sm text-foreground-muted">{hint}</p>}
      {error === undefined ? null : <p className="text-sm font-medium text-foreground">{error}</p>}
    </div>
  );
}

export type DateRangeValue = { readonly from: string; readonly to: string };

export type DateRangeProps = {
  readonly label: string;
  readonly value: DateRangeValue;
  readonly onChange: (value: DateRangeValue) => void;
  readonly hint?: string;
  readonly error?: string;
  readonly className?: string;
};

/**
 * Two date fields that belong together (UI-14). Dates are UTC days, `YYYY-MM-DD`, as the API
 * wants them: a local-time picker would move a payment into another month (UI-36).
 */
export function DateRange({ label, value, onChange, hint, error, className }: DateRangeProps) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <fieldset className={cn('flex flex-col gap-1', className)}>
      <legend className="text-sm font-medium text-foreground">{label}</legend>
      {open ? (
        <div className="flex items-end gap-2">
          <Input
            label="From"
            type="date"
            value={value.from}
            onChange={(from) => onChange({ ...value, from })}
            className="flex-1"
          />
          <Input
            label="To"
            type="date"
            value={value.to}
            onChange={(to) => onChange({ ...value, to })}
            className="flex-1"
          />
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <p id={id} className="text-sm text-foreground">
            {value.from === '' && value.to === ''
              ? 'All months'
              : `${value.from === '' ? 'the start' : value.from} to ${value.to === '' ? 'now' : value.to}`}
          </p>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className={cn(
              'rounded-md border border-border-strong px-2.5 py-1 text-sm text-foreground',
              'hover:bg-surface-muted',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
            )}
          >
            Choose dates
          </button>
        </div>
      )}
      {hint === undefined ? null : <p className="text-sm text-foreground-muted">{hint}</p>}
      {error === undefined ? null : <p className="text-sm font-medium text-foreground">{error}</p>}
    </fieldset>
  );
}

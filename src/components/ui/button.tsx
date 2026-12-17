import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';
import { Icon } from './icon';

/**
 * The one button (standards UI-13, UI-14).
 *
 * Variants, not copies: `primary` is for the one action a view is about, `quiet` for a second
 * action, `text` for a link-like action. No button here changes platform data (UI-64).
 */
type Variant = 'primary' | 'quiet' | 'text';
type Size = 'sm' | 'md';

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-primary text-on-primary hover:bg-primary-hover border border-transparent',
  quiet: 'bg-surface text-foreground border border-border-strong hover:bg-surface-muted',
  text: 'bg-transparent text-foreground border border-transparent hover:bg-surface-muted',
};

const SIZES: Record<Size, string> = {
  sm: 'text-sm px-2.5 py-1 gap-1.5',
  md: 'text-sm px-4 py-2 gap-2',
};

export type ButtonProps = {
  readonly children: ReactNode;
  readonly variant?: Variant;
  readonly size?: Size;
  readonly type?: 'button' | 'submit';
  readonly disabled?: boolean;
  readonly onClick?: () => void;
  readonly className?: string;
  /** A button whose only content is an icon still needs a word for a screen reader. */
  readonly label?: string;
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  disabled = false,
  onClick,
  className,
  label,
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      aria-label={label}
      className={cn(
        'inline-flex items-center rounded-md font-medium transition-colors',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
        'motion-reduce:transition-none',
        'disabled:cursor-not-allowed disabled:opacity-60',
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
    >
      {children}
    </button>
  );
}

export type IconButtonProps = {
  readonly icon: Parameters<typeof Icon>[0]['name'];
  readonly label: string;
  readonly onClick?: () => void;
  readonly className?: string;
};

/** A square, wordless button: one icon, one accessible label (standards UI-60). */
export function IconButton({ icon, label, onClick, className }: IconButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex items-center justify-center rounded-md border border-transparent p-1.5',
        'text-foreground hover:bg-surface-muted',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
        'motion-reduce:transition-none',
        className,
      )}
    >
      <Icon name={icon} size="sm" />
    </button>
  );
}

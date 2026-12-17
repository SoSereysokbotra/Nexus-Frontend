import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

/**
 * A block of content (standards UI-14, UI-51).
 *
 * One item never carries a border, a shadow and a background at once. `Card` has a border only;
 * `muted` uses the gray surface and no shadow.
 */
export type CardProps = {
  readonly children: ReactNode;
  readonly variant?: 'default' | 'muted';
  readonly className?: string;
};

export function Card({ children, variant = 'default', className }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-lg',
        variant === 'default' ? 'bg-surface border border-border' : 'bg-surface-muted border border-transparent',
        className,
      )}
    >
      {children}
    </div>
  );
}

export type CardHeaderProps = {
  readonly title: string;
  readonly description?: string;
  readonly action?: ReactNode;
};

export function CardHeader({ title, description, action }: CardHeaderProps) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border px-4 py-3">
      <div>
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        {description === undefined ? null : (
          <p className="mt-1 text-sm text-foreground-muted">{description}</p>
        )}
      </div>
      {action === undefined ? null : <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function CardBody({ children, className }: { readonly children: ReactNode; readonly className?: string }) {
  return <div className={cn('px-4 py-4', className)}>{children}</div>;
}

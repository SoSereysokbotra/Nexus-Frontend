import { cn } from '@/lib/cn';
import { t } from '@/lib/messages';
import { Icon } from './icon';

/**
 * Loading, empty and failure (standards UI-27, UI-50).
 *
 * One broken part of a page shows its own `ErrorState` and leaves the rest of the page working;
 * a page never blanks because one call failed.
 */
export type SkeletonProps = {
  readonly lines?: number;
  readonly className?: string;
  /** Screen readers hear "Loading" once, from the wrapper, not from each bar. */
  readonly label?: string;
};

export function Skeleton({ lines = 3, className, label }: SkeletonProps) {
  return (
    <div className={cn('flex flex-col gap-2', className)} role="status" aria-busy="true">
      <span className="sr-only">{label ?? t('states.loading')}</span>
      {Array.from({ length: lines }, (_unused, index) => (
        <div
          key={index}
          className="h-4 animate-pulse rounded-sm bg-surface-muted motion-reduce:animate-none"
          style={{ width: index === lines - 1 ? '60%' : '100%' }}
        />
      ))}
    </div>
  );
}

export type EmptyStateProps = {
  readonly title?: string;
  readonly body?: string;
  readonly action?: React.ReactNode;
  readonly className?: string;
};

export function EmptyState({ title, body, action, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center gap-2 px-4 py-10 text-center', className)}>
      <Icon name="empty" size="lg" className="text-foreground-muted" />
      <p className="text-sm font-medium text-foreground">{title ?? t('states.emptyTitle')}</p>
      <p className="max-w-prose text-sm text-foreground-muted">{body ?? t('states.emptyBody')}</p>
      {action === undefined ? null : <div className="mt-2">{action}</div>}
    </div>
  );
}

export type ErrorStateProps = {
  readonly title?: string;
  readonly message: string;
  readonly nextStep?: string;
  readonly action?: React.ReactNode;
  readonly className?: string;
};

/** The page's own words for a failure (UI-28), never the server's text or a stack trace. */
export function ErrorState({ title, message, nextStep, action, className }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn('flex flex-col items-start gap-2 border-l-2 border-danger px-4 py-3', className)}
    >
      <p className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
        <Icon name="failed" size="sm" />
        {title ?? t('states.errorTitle')}
      </p>
      <p className="text-sm text-foreground">{message}</p>
      {nextStep === undefined ? null : <p className="text-sm text-foreground-muted">{nextStep}</p>}
      {action === undefined ? null : <div className="mt-1">{action}</div>}
    </div>
  );
}

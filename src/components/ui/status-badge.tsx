import { cn } from '@/lib/cn';
import { t } from '@/lib/messages';
import type { StatusAppearance } from '@/lib/status';
import { Icon } from './icon';

/**
 * Status is shown by shape, icon and word (standards UI-8, UI-1).
 *
 * The loudest look is kept for problems: a filled `danger` box with an icon and a word. Healthy
 * rows have no box at all, so a page where everything works looks calm and one failure is the
 * darkest thing on it.
 */
const SHAPES: Record<StatusAppearance['shape'], string> = {
  problem: 'bg-danger text-on-danger border border-transparent',
  attention: 'bg-warning text-on-warning border border-transparent',
  progress: 'bg-surface text-foreground border border-border-strong',
  healthy: 'bg-transparent text-foreground border border-transparent px-0',
  unknown: 'bg-transparent text-foreground-muted border border-transparent px-0',
};

export type StatusBadgeProps = {
  readonly appearance: StatusAppearance;
  readonly className?: string;
  /** A word from the page instead of the status map's own, when the page knows more. */
  readonly label?: string;
};

export function StatusBadge({ appearance, className, label }: StatusBadgeProps) {
  const text = label ?? t(appearance.labelKey);
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-sm font-medium whitespace-nowrap',
        SHAPES[appearance.shape],
        className,
      )}
    >
      <Icon name={appearance.icon} size="sm" />
      {text}
    </span>
  );
}

export type ProblemNoticeProps = {
  readonly appearance: StatusAppearance;
  readonly title: string;
  readonly body?: string;
  readonly className?: string;
};

/**
 * A status that carries a sentence: the stale notice of UI-31 and the "Sample data" bar of UI-26.
 * Same shapes as the badge, so a reader learns one language.
 */
export function StatusNotice({ appearance, title, body, className }: ProblemNoticeProps) {
  return (
    <div
      className={cn(
        'flex items-start gap-2 rounded-md px-3 py-2 text-sm',
        SHAPES[appearance.shape],
        className,
      )}
      role="status"
    >
      <Icon name={appearance.icon} size="sm" className="mt-0.5" />
      <div>
        <p className="font-medium">{title}</p>
        {body === undefined ? null : <p className="mt-0.5">{body}</p>}
      </div>
    </div>
  );
}

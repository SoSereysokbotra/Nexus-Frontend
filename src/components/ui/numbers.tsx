/**
 * The one way to format a value (standards UI-35, UI-33).
 *
 * Every component here takes the API's value unchanged and only makes it readable. A null
 * shows the dash and explains itself in a tooltip, so a missing loss ratio is never read as 0.
 */
import { formatCount, formatDateTime, formatDays, formatDuration, formatMoney, formatRatio, NULL_VALUE } from '@/lib/format';
import { cn } from '@/lib/cn';
import { t, type MessageKey } from '@/lib/messages';
import type { Money as MoneyValue, PolicyType } from '@/lib/api/types';

export type NullReason = 'missing' | 'notEarned' | 'notDecided' | 'notClosed';

/** Why a value has no number, in the reader's words (UI-33). It goes in the dash's tooltip. */
export function nullReason(reason: NullReason, extra?: { readonly policyType?: PolicyType }): string {
  return extra?.policyType === undefined
    ? t(`numbers.reason.${reason}` as MessageKey)
    : t(`numbers.reason.${reason}For` as MessageKey, { policyType: extra.policyType });
}

function reasonText(reason: NullReason | string): string {
  return (['missing', 'notEarned', 'notDecided', 'notClosed'] as const).includes(reason as NullReason)
    ? t(`numbers.reason.${reason as NullReason}` as MessageKey)
    : reason;
}

function Nothing({ reason, className }: { readonly reason: NullReason | string; readonly className?: string }) {
  const text = reasonText(reason);
  return (
    <span
      className={cn('text-foreground-muted', className)}
      title={text}
      aria-label={`${NULL_VALUE}: ${text}`}
    >
      {NULL_VALUE}
    </span>
  );
}

/** `$1,234.50`. The amount arrives as a decimal string from the API. */
export function Money({
  amount,
  currency = 'USD',
  compact = false,
  reason = 'missing',
}: {
  readonly amount: string | null | undefined;
  readonly currency?: MoneyValue['currency'];
  readonly compact?: boolean;
  readonly reason?: NullReason | string;
}) {
  if (amount === null || amount === undefined) return <Nothing reason={reason} />;
  const text = formatMoney({ amount, currency }, { compact });
  const exact = formatMoney({ amount, currency });
  return (
    <span className="tabular-nums" title={compact ? exact : undefined}>
      {text}
    </span>
  );
}

/** `157,665`. */
export function Count({
  count,
  reason = 'missing',
}: {
  readonly count: number | null | undefined;
  readonly reason?: NullReason | string;
}) {
  if (count === null || count === undefined) return <Nothing reason={reason} />;
  return <span className="tabular-nums">{formatCount(count)}</span>;
}

/** `0.6231` is shown as `62.3%`. */
export function Ratio({
  ratio,
  reason = 'missing',
}: {
  readonly ratio: number | null | undefined;
  readonly reason?: NullReason | string;
}) {
  if (ratio === null || ratio === undefined) return <Nothing reason={reason} />;
  return <span className="tabular-nums">{formatRatio(ratio)}</span>;
}

/** `4.3 days`. */
export function Days({
  days,
  reason = 'missing',
}: {
  readonly days: number | null | undefined;
  readonly reason?: NullReason | string;
}) {
  if (days === null || days === undefined) return <Nothing reason={reason} />;
  return <span className="tabular-nums">{formatDays(days)}</span>;
}

/** `4 min 12 s`, from seconds. */
export function Duration({
  seconds,
  reason = 'missing',
}: {
  readonly seconds: number | null | undefined;
  readonly reason?: NullReason | string;
}) {
  if (seconds === null || seconds === undefined) return <Nothing reason={reason} />;
  return <span className="tabular-nums">{formatDuration(seconds)}</span>;
}

/** `2026-12-16 02:00 UTC`. All times are UTC and say so (UI-36). */
export function DateTime({
  at,
  reason = 'missing',
}: {
  readonly at: string | null | undefined;
  readonly reason?: NullReason | string;
}) {
  if (at === null || at === undefined) return <Nothing reason={reason} />;
  return <span className="tabular-nums">{formatDateTime(at)}</span>;
}

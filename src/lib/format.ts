/**
 * One way to format each kind of value (standards UI-35, UI-36, UI-33).
 *
 * Every function takes null and undefined and answers the dash, never zero. All times are UTC
 * and say so. Nothing here adds up a business number (UI-30): money arrives as a decimal
 * string from the API and is only made readable.
 */
import { t } from './messages';

/** Null is not zero (UI-33). The dash says "no value", and the caller explains why in a tooltip. */
export const NULL_VALUE = '–';

export type MoneyValue = { readonly amount: string | null; readonly currency: string } | null | undefined;const groupThousands = (digits: string): string =>
  digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

type ParsedMoney = { negative: boolean; whole: string; cents: string };

function parseMoney(amount: string): ParsedMoney | null {
  const match = /^(-?)(\d+)(?:\.(\d+))?$/.exec(amount.trim());
  if (match === null) return null;
  const cents = (match[3] ?? '').padEnd(2, '0').slice(0, 2);
  return { negative: match[1] === '-', whole: match[2] ?? '0', cents };
}

/**
 * `$1,234.50`, or `$1.2M` with `compact` for a headline. The exact value goes in the tooltip
 * of the headline (UI-35).
 */
export function formatMoney(value: MoneyValue, options?: { readonly compact?: boolean }): string {
  if (value === null || value === undefined || value.amount === null) return NULL_VALUE;
  const parsed = parseMoney(value.amount);
  if (parsed === null) return NULL_VALUE;

  const sign = parsed.negative ? '-' : '';
  const whole = Number.parseInt(parsed.whole, 10);
  const cents = Number.parseInt(parsed.cents, 10);

  if (options?.compact === true && whole >= 1_000) {
    const millions = whole / 1_000_000;
    if (whole >= 1_000_000) return `${sign}$${millions.toFixed(1)}M`;
    return `${sign}$${(whole / 1_000).toFixed(1)}K`;
  }

  const negative = parsed.negative && (whole > 0 || cents > 0);
  return `${negative ? '-' : ''}$${groupThousands(String(whole))}.${parsed.cents}`;
}

/** `157,665`. */
export function formatCount(count: number | null | undefined): string {
  if (count === null || count === undefined || !Number.isFinite(count)) return NULL_VALUE;
  const negative = count < 0;
  const [whole = '0', fraction] = Math.abs(count).toString().split('.');
  const grouped = groupThousands(whole);
  return `${negative ? '-' : ''}${grouped}${fraction === undefined ? '' : `.${fraction}`}`;
}

/** `0.6231` is shown as `62.3%`. */
export function formatRatio(ratio: number | null | undefined): string {
  if (ratio === null || ratio === undefined || !Number.isFinite(ratio)) return NULL_VALUE;
  return `${(ratio * 100).toFixed(1)}%`;
}

/** A number that is already a day count: `4.25` becomes `4.3 days`. */
export function formatDays(days: number | null | undefined): string {
  if (days === null || days === undefined || !Number.isFinite(days)) return NULL_VALUE;
  return `${days.toFixed(1)} days`;
}

/** `4 min 12 s`. Rounded to the second; the reader is never given fractions of a second. */
export function formatDuration(seconds: number | null | undefined): string {
  if (seconds === null || seconds === undefined || !Number.isFinite(seconds) || seconds < 0) {
    return NULL_VALUE;
  }
  const total = Math.round(seconds);
  if (total < 60) return `${total} s`;
  const minutes = Math.floor(total / 60);
  if (minutes < 60) {
    const rest = total % 60;
    return rest === 0 ? `${minutes} min` : `${minutes} min ${rest} s`;
  }
  const hours = Math.floor(minutes / 60);
  const restMinutes = minutes % 60;
  return restMinutes === 0 ? `${hours} h` : `${hours} h ${restMinutes} min`;
}

function parts(iso: string): { date: string; time: string; valid: boolean } {
  const match = /^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}:\d{2})(?::(\d{2}))?)?/.exec(iso.trim());
  if (match === null) return { date: '', time: '', valid: false };
  const seconds = match[3] === undefined ? '' : `:${match[3]}`;
  return { date: match[1] ?? '', time: match[2] === undefined ? '' : `${match[2]}${seconds}`, valid: true };
}

/** `2026-12-16 02:00 UTC` (UI-36). The platform's times are UTC, so the label says so. */
export function formatDateTime(iso: string | null | undefined): string {
  if (iso === null || iso === undefined) return NULL_VALUE;
  const parsed = parts(iso);
  if (!parsed.valid || parsed.time === '') return NULL_VALUE;
  return `${parsed.date} ${parsed.time} UTC`;
}

/** `2026-12-16`, from a date field or the date part of a timestamp. */
export function formatDate(value: string | null | undefined): string {
  if (value === null || value === undefined) return NULL_VALUE;
  const parsed = parts(value);
  return parsed.valid ? parsed.date : NULL_VALUE;
}

/** `2026-12`, for a month stored as its first day (`revenue_month`, `filed_month`). */
export function formatMonth(value: string | null | undefined): string {
  if (value === null || value === undefined) return NULL_VALUE;
  const parsed = parts(value);
  return parsed.valid ? parsed.date.slice(0, 7) : NULL_VALUE;
}

/** The accessible reading of a formatted value, e.g. for `aria-label`. */
export function describeMoney(value: MoneyValue): string {
  const formatted = formatMoney(value);
  return formatted === NULL_VALUE ? t('numbers.noValue') : formatted;
}

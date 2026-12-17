/**
 * The freshness every sample answer carries (A2, standards UI-26).
 *
 * `sampleData` is always true, so the site shows its "Sample data" bar and no reader mistakes
 * these numbers for the platform's own.
 */
import type { Freshness, Money } from '../../src/lib/api/types';

/** The day the sample answers are for. */
export const SAMPLE_AS_OF = '2026-12-16';

/** When the sample Gold snapshot was "published". */
export const SAMPLE_PUBLISHED_AT = '2026-12-16T02:04:11Z';

export const SAMPLE_SNAPSHOT_ID = 'sample-9182736455647382910';

export function sampleFreshness(
  overrides: Partial<Pick<Freshness, 'asOf' | 'publishedAt' | 'snapshotId' | 'stale' | 'staleReason'>> = {},
): Freshness {
  return {
    asOf: overrides.asOf ?? SAMPLE_AS_OF,
    publishedAt: overrides.publishedAt ?? SAMPLE_PUBLISHED_AT,
    snapshotId: overrides.snapshotId ?? SAMPLE_SNAPSHOT_ID,
    stale: overrides.stale ?? false,
    staleReason: overrides.staleReason ?? null,
    sampleData: true,
  };
}

/** A USD amount as the contract sends it: a decimal string, so no cent is lost. */
export function usd(decimal: string): Money {
  return { amount: Number.parseFloat(decimal).toFixed(2), currency: 'USD' };
}

export function usdFrom(number: number): Money {
  return { amount: number.toFixed(2), currency: 'USD' };
}

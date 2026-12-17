/**
 * Sample overdue payments for `/v1/delinquency` (Q5, A3, A5).
 *
 * One snapshot day of `gold.payment_delinquency`. The bucket totals are made here; the page
 * only prints them. A bucket the platform did not produce a row for is absent, not zero.
 */
import type {
  AgingBucket,
  DelinquencyBucketTotal,
  DelinquencyResponse,
  DelinquencyRow,
  DelinquencyTotals,
} from '../../src/lib/api/types';
import { AGING_BUCKETS, POLICY_TYPES } from '../../src/lib/api/enums';
import { sampleFreshness, usdFrom } from './freshness';
import { intBetween, seeded } from './random';

export const DELINQUENCY_AS_OF = '2026-12-16';

/** How many overdue payments each bucket holds in the sample day. */
const BUCKET_COUNTS: Readonly<Record<AgingBucket, number>> = {
  '1-30': 820,
  '31-60': 288,
  '61-90': 121,
  '90+': 55,
};

let cache: DelinquencyRow[] | undefined;

export function bucketOf(daysOverdue: number): AgingBucket {
  if (daysOverdue <= 30) return '1-30';
  if (daysOverdue <= 60) return '31-60';
  if (daysOverdue <= 90) return '61-90';
  return '90+';
}

export function allDelinquencyRows(): DelinquencyRow[] {
  if (cache !== undefined) return cache;
  const next = seeded(43);
  const rows: DelinquencyRow[] = [];
  let paymentId = 900_000;
  for (const bucket of AGING_BUCKETS) {
    const count = BUCKET_COUNTS[bucket];
    for (let index = 0; index < count; index += 1) {
      paymentId += intBetween(next, 1, 9);
      const daysOverdue =
        bucket === '1-30'
          ? intBetween(next, 1, 30)
          : bucket === '31-60'
            ? intBetween(next, 31, 60)
            : bucket === '61-90'
              ? intBetween(next, 61, 90)
              : intBetween(next, 91, 240);
      rows.push({
        asOfDate: DELINQUENCY_AS_OF,
        customerId: intBetween(next, 100_000, 112_479),
        policyId: intBetween(next, 200_000, 296_479),
        paymentId,
        amount: usdFrom(intBetween(next, 4_000, 68_000) / 100),
        daysOverdue,
        agingBucket: bucketOf(daysOverdue),
        policyType: POLICY_TYPES[intBetween(next, 0, POLICY_TYPES.length - 1)] ?? null,
      });
    }
  }
  cache = rows;
  return rows;
}

export function delinquencyTotals(rows: readonly DelinquencyRow[]): DelinquencyTotals {
  const buckets: DelinquencyBucketTotal[] = [];
  for (const bucket of AGING_BUCKETS) {
    const subset = rows.filter((row) => row.agingBucket === bucket);
    if (subset.length === 0) continue;
    const cents = subset.reduce((sum, row) => sum + Math.round(Number(row.amount.amount ?? '0') * 100), 0);
    buckets.push({ bucket, paymentCount: subset.length, amount: usdFrom(cents / 100) });
  }
  const allCents = rows.reduce((sum, row) => sum + Math.round(Number(row.amount.amount ?? '0') * 100), 0);
  return {
    asOfDate: rows[0]?.asOfDate ?? DELINQUENCY_AS_OF,
    paymentCount: rows.length,
    amount: usdFrom(allCents / 100),
    buckets,
  };
}

export function delinquencyResponse(
  items: readonly DelinquencyRow[],
  page: DelinquencyResponse['page'],
  appliedSort: string,
): DelinquencyResponse {
  return {
    freshness: sampleFreshness(),
    asOfDate: DELINQUENCY_AS_OF,
    items: [...items],
    page,
    totals: delinquencyTotals(allDelinquencyRows()),
    appliedSort,
  };
}

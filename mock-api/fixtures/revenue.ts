/**
 * Sample revenue for `/v1/revenue/monthly` (Q2, A3).
 *
 * One row per month and policy type, as `gold.monthly_revenue_v2` holds them. The totals are
 * summed here, on the serving side, because the browser must never add up a column (UI-30).
 */
import type { Money, PolicyType, RevenueMonth, RevenueResponse, RevenueTotals } from '../../src/lib/api/types';
import { sampleFreshness, usdFrom } from './freshness';
import { POLICY_TYPES } from '../../src/lib/api/enums';
import { seeded } from './random';

/** The months the sample covers, as their first day. */
export const REVENUE_MONTHS: readonly string[] = [
  '2026-01-01',
  '2026-02-01',
  '2026-03-01',
  '2026-04-01',
  '2026-05-01',
  '2026-06-01',
  '2026-07-01',
  '2026-08-01',
  '2026-09-01',
  '2026-10-01',
  '2026-11-01',
  '2026-12-01',
];

/** A baseline per policy type, so the sample looks like insurance rather than noise. */
const BASELINE: Readonly<Record<PolicyType, number>> = {
  AUTO: 48_000,
  HOME: 62_000,
  HEALTH: 91_000,
  LIFE: 37_000,
  TRAVEL: 14_000,
};

let cache: RevenueMonth[] | undefined;

export function allRevenueRows(): RevenueMonth[] {
  if (cache !== undefined) return cache;
  const next = seeded(23);
  const rows: RevenueMonth[] = [];
  for (const [monthIndex, revenueMonth] of REVENUE_MONTHS.entries()) {
    const growth = 1 + monthIndex * 0.012;
    for (const policyType of POLICY_TYPES) {
      const base = (BASELINE[policyType] ?? 20_000) * growth;
      const gross = base * (0.85 + next() * 0.3);
      const refunds = gross * (0.006 + next() * 0.02);
      rows.push({
        revenueMonth,
        policyType,
        completedPaymentCount: Math.round(gross / (120 + next() * 80)),
        grossRevenue: usdFrom(gross),
        refunds: usdFrom(refunds),
        netRevenue: usdFrom(gross - refunds),
      });
    }
  }
  cache = rows;
  return rows;
}

function sumMoney(values: readonly Money[]): Money {
  const cents = values.reduce((total, value) => total + Math.round(Number(value.amount ?? '0') * 100), 0);
  return usdFrom(cents / 100);
}

export function revenueTotals(rows: readonly RevenueMonth[]): RevenueTotals {
  const months = [...new Set(rows.map((row) => row.revenueMonth))].sort();
  return {
    from: months[0] ?? '1970-01-01',
    to: months[months.length - 1] ?? '1970-01-01',
    monthCount: months.length,
    completedPaymentCount: rows.reduce((sum, row) => sum + row.completedPaymentCount, 0),
    grossRevenue: sumMoney(rows.map((row) => row.grossRevenue)),
    refunds: sumMoney(rows.map((row) => row.refunds)),
    netRevenue: sumMoney(rows.map((row) => row.netRevenue)),
  };
}

export function revenueResponse(rows: readonly RevenueMonth[]): RevenueResponse {
  return {
    freshness: sampleFreshness(),
    items: [...rows],
    totals: revenueTotals(rows),
    exclusions: [
      {
        label: 'excluded_payments',
        count: 128,
        reason: 'No known policy, so the payment has no policy_type',
      },
    ],
  };
}

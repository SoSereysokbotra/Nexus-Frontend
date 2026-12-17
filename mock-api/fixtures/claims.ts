/**
 * Sample claims for `/v1/claims/analytics` (Q3, Q4, A3).
 *
 * Rows follow `gold.claims_analytics`: filing month × policy type × claim type. The totals are
 * made here because percentiles and rates cannot be added up from rows (A3).
 */
import type {
  ClaimType,
  ClaimsByType,
  ClaimsResponse,
  ClaimsRow,
  ClaimsTotals,
  PolicyType,
} from '../../src/lib/api/types';
import { POLICY_TYPES } from '../../src/lib/api/enums';
import { sampleFreshness, usdFrom } from './freshness';
import { REVENUE_MONTHS } from './revenue';
import { seeded } from './random';

/**
 * The claim types each kind of insurance sees, as the platform's generator makes them
 * (`generator/profiles/default.yaml` in the backend). Claim types are an open list (contract 1.1.0).
 */
const CLAIM_TYPES_BY_POLICY: Readonly<Record<PolicyType, readonly ClaimType[]>> = {
  AUTO: ['COLLISION', 'THEFT', 'GLASS'],
  HOME: ['FIRE', 'WATER_DAMAGE', 'THEFT'],
  HEALTH: ['HOSPITALIZATION', 'OUTPATIENT'],
  LIFE: ['DEATH', 'CRITICAL_ILLNESS'],
  TRAVEL: ['TRIP_CANCELLATION', 'MEDICAL_ABROAD', 'LOST_BAGGAGE'],
};

const CLAIM_COUNT_BY_POLICY: Readonly<Record<PolicyType, number>> = {
  AUTO: 34,
  HOME: 22,
  HEALTH: 41,
  LIFE: 6,
  TRAVEL: 12,
};

let cache: ClaimsRow[] | undefined;

export function allClaimsRows(): ClaimsRow[] {
  if (cache !== undefined) return cache;
  const next = seeded(31);
  const rows: ClaimsRow[] = [];
  for (const filedMonth of REVENUE_MONTHS) {
    for (const policyType of POLICY_TYPES) {
      const types = CLAIM_TYPES_BY_POLICY[policyType];
      for (const claimType of types) {
        const claimCount = Math.max(
          1,
          Math.round(((CLAIM_COUNT_BY_POLICY[policyType] ?? 10) / types.length) * (0.7 + next() * 0.6)),
        );
        const claimedPerClaim = 1_400 + next() * 7_600;
        const totalClaimed = claimCount * claimedPerClaim;
        const decided = Math.round(claimCount * (0.62 + next() * 0.3));
        const approvedCount = Math.round(decided * (0.55 + next() * 0.35));
        const totalApproved = approvedCount * claimedPerClaim * (0.68 + next() * 0.24);
        const openClaims = claimCount - decided;
        const closed = decided;
        const p50 = closed === 0 ? null : Number((4.2 + next() * 9.4).toFixed(2));
        const p90 = p50 === null ? null : Number((p50 + 6 + next() * 21).toFixed(2));
        const avg = p50 === null || p90 === null ? null : Number(((p50 + p90) / 2.4).toFixed(2));
        rows.push({
          filedMonth,
          policyType,
          claimType,
          claimCount,
          totalClaimed: usdFrom(totalClaimed),
          totalApproved: usdFrom(totalApproved),
          approvalRate: decided === 0 ? null : Number((approvedCount / decided).toFixed(4)),
          avgProcessingDays: avg,
          p50ProcessingDays: p50,
          p90ProcessingDays: p90,
          openClaims,
        });
      }
    }
  }
  cache = rows;
  return rows;
}

function sumMoney(rows: readonly ClaimsRow[], pick: (row: ClaimsRow) => { amount: string | null }): number {
  return rows.reduce((total, row) => total + Number(pick(row).amount ?? '0'), 0);
}

/** The weighted mean of a column over the claims behind it. Null when no row has a value. */
function weighted(rows: readonly ClaimsRow[], pick: (row: ClaimsRow) => number | null): number | null {
  let weight = 0;
  let total = 0;
  for (const row of rows) {
    const value = pick(row);
    if (value === null) continue;
    total += value * row.claimCount;
    weight += row.claimCount;
  }
  return weight === 0 ? null : total / weight;
}

function groupTotals(rows: readonly ClaimsRow[]): Omit<ClaimsTotals, 'byType'> {
  const approvalRate = weighted(rows, (row) => row.approvalRate ?? null);
  const avg = weighted(rows, (row) => row.avgProcessingDays ?? null);
  const p50 = weighted(rows, (row) => row.p50ProcessingDays ?? null);
  const p90 = weighted(rows, (row) => row.p90ProcessingDays ?? null);
  return {
    claimCount: rows.reduce((sum, row) => sum + row.claimCount, 0),
    totalClaimed: usdFrom(sumMoney(rows, (row) => row.totalClaimed)),
    totalApproved: usdFrom(sumMoney(rows, (row) => row.totalApproved)),
    approvalRate: approvalRate === null ? null : Number(approvalRate.toFixed(4)),
    avgProcessingDays: avg === null ? null : Number(avg.toFixed(2)),
    p50ProcessingDays: p50 === null ? null : Number(p50.toFixed(2)),
    p90ProcessingDays: p90 === null ? null : Number(p90.toFixed(2)),
    openClaims: rows.reduce((sum, row) => sum + row.openClaims, 0),
  };
}

export function claimsTotals(rows: readonly ClaimsRow[]): ClaimsTotals {
  const byType: ClaimsByType[] = [];
  for (const policyType of POLICY_TYPES) {
    const subset = rows.filter((row) => row.policyType === policyType);
    if (subset.length === 0) continue;
    byType.push({ policyType, ...groupTotals(subset) });
  }
  byType.sort((a, b) => b.claimCount - a.claimCount);
  return { ...groupTotals(rows), byType };
}

export function claimsResponse(rows: readonly ClaimsRow[]): ClaimsResponse {
  return {
    freshness: sampleFreshness(),
    items: [...rows],
    totals: claimsTotals(rows),
    exclusions: [
      {
        label: 'orphan_claims',
        count: 12,
        reason: 'Claims on a policy Silver does not have',
      },
    ],
  };
}

/**
 * Sample Customer 360 records for `/v1/customers/{id}/360` (Q1).
 *
 * Names are invented and emails are masked as Gold stores them (standards UI-63).
 */
import type { Customer360 } from '../../src/lib/api/types';
import { sampleFreshness, usdFrom } from './freshness';
import { intBetween, seeded } from './random';

const FIRST = ['Ari', 'Bao', 'Chandra', 'Dara', 'Eli', 'Fatima', 'Grace', 'Hiro', 'Ines', 'Jonas', 'Kem', 'Lucia'];
const LAST = ['Okafor', 'Nakamura', 'Silva', 'Haddad', 'Novak', 'Kim', 'Duarte', 'Mensah', 'Petrov', 'Reyes', 'Costa'];
const DOMAINS = ['example.com', 'mail.example', 'yahoo.example'];
const COUNTRIES = ['US', 'GB', 'AU', 'CA', 'DE', 'SG', 'JP', 'BR'];
const REGIONS = ['Americas', 'Europe', 'Asia-Pacific', 'Americas', 'Europe', 'Asia-Pacific', 'Asia-Pacific', 'Americas'];

function pick<T>(items: readonly T[], index: number): T {
  const value = items[index % items.length];
  if (value === undefined) throw new Error('empty sample list');
  return value;
}

/** A record for any id, so the sample never 404s for an id a demo happens to use. */
export function customer360(id: number): Customer360 {
  const next = seeded(id + 977);
  const first = pick(FIRST, id);
  const last = pick(LAST, id * 3);
  const hasEmail = id % 11 !== 0;
  const activePolicies = intBetween(next, 0, 3);
  const premiumPerPolicy = intBetween(next, 60_000, 240_000) / 100;
  const lifetimePaid = activePolicies * premiumPerPolicy * (0.5 + next() * 2.6);
  const outstanding = next() > 0.45 ? intBetween(next, 0, 120_000) / 100 : 0;
  const overdue = outstanding === 0 ? 0 : Math.round(outstanding * (0.2 + next() * 0.75) * 100) / 100;
  const claimCount = id % 7 === 0 ? 0 : intBetween(next, 1, 4);
  const countryIndex = id % COUNTRIES.length;
  const lastPaymentDaysAgo = intBetween(next, 0, 60);

  return {
    freshness: sampleFreshness(),
    customerId: id,
    fullName: `${first} ${last}`,
    emailMasked: hasEmail ? `${first.slice(0, 1).toLowerCase()}***@${pick(DOMAINS, id)}` : null,
    countryCode: pick(COUNTRIES, countryIndex),
    region: pick(REGIONS, countryIndex),
    activePolicyCount: activePolicies,
    totalAnnualPremium: usdFrom(activePolicies * premiumPerPolicy),
    lifetimePaid: usdFrom(lifetimePaid),
    outstandingAmount: usdFrom(outstanding),
    overdueAmount: usdFrom(overdue),
    claimCount,
    totalClaimed: usdFrom(claimCount * intBetween(next, 80_000, 900_000) / 100),
    lastPaymentAt:
      lifetimePaid === 0
        ? null
        : new Date(Date.parse('2026-12-16T02:00:00Z') - lastPaymentDaysAgo * 86_400_000).toISOString(),
    isActiveCustomer: activePolicies >= 1,
  };
}

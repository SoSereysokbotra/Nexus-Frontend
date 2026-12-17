/**
 * Sample Gold catalogue for `/v1/datasets` (A6).
 *
 * Questions, grains, versions and columns are the real ones from docs/reference/gold.md and
 * spec §7.4.1; the row counts and the one stale dataset are sample data.
 */
import type { Dataset, DatasetColumn, DatasetSummary } from '../../src/lib/api/types';
import { sampleFreshness } from './freshness';

function column(
  name: string,
  type: string,
  description: string,
  extra: Partial<Pick<DatasetColumn, 'nullable' | 'unit'>> = {},
): DatasetColumn {
  return { name, type, description, nullable: extra.nullable ?? false, unit: extra.unit ?? null };
}

const money = { unit: 'USD', nullable: false } as const;
const ratio = { unit: 'ratio', nullable: true } as const;
const days = { unit: 'days', nullable: true } as const;

const DATASETS: readonly Dataset[] = [
  {
    freshness: sampleFreshness(),
    name: 'monthly_revenue_v2',
    qualifiedName: 'lake.gold.monthly_revenue_v2',
    question: 'How much money did the company receive each month, by type of insurance? (Q2)',
    datasetVersion: 2,
    owner: 'Data Engineering',
    grain: 'One row per (revenue_month, policy_type) in which a payment was received',
    refresh: 'On demand, recomputing the current month; closed months stay as published',
    rowCount: 60,
    status: 'FRESH',
    inputs: ['silver.payments', 'silver.policies'],
    keyColumns: ['revenue_month', 'policy_type'],
    partitioning: null,
    exclusions: [
      {
        label: 'excluded_payments',
        count: 128,
        reason: 'No known policy, so the payment has no policy_type (PAY-004 counts them)',
      },
    ],
    columns: [
      column('revenue_month', 'date', "The UTC month of the payment's payment_date, as the first day of the month."),
      column('policy_type', 'string', 'The type of the paid policy: AUTO, HOME, HEALTH, LIFE or TRAVEL.'),
      column('completed_payment_count', 'bigint', 'Payments received in the month: COMPLETED, plus REFUNDED (a refund follows a completed payment).'),
      column('gross_revenue', 'decimal(18,2)', 'Sum of amount of those payments: all the money received in the month.', money),
      column('refunds', 'decimal(18,2)', 'Sum of amount of the ones later refunded. Zero when there were none.', money),
      column('net_revenue', 'decimal(18,2)', 'gross_revenue minus refunds: the money received and kept.', money),
    ],
  },
  {
    freshness: sampleFreshness(),
    name: 'customer_360',
    qualifiedName: 'lake.gold.customer_360',
    question: 'Who is each customer, and where do they stand with us today? (Q1)',
    datasetVersion: 1,
    owner: 'Data Engineering',
    grain: 'One row per customer that exists today (not deleted, not quarantined)',
    refresh: 'Daily, with the publish_gold run at 02:00 UTC',
    rowCount: 12_480,
    status: 'FRESH',
    inputs: [
      'silver.customers',
      'silver.country_region',
      'silver.policies',
      'silver.payments',
      'silver.claims',
    ],
    keyColumns: ['customer_id'],
    partitioning: null,
    exclusions: [
      { label: 'orphan_payments', count: 3, reason: 'The payment names a customer that is not in the dataset' },
      { label: 'orphan_claims', count: 12, reason: 'The claim names a customer that is not in the dataset' },
    ],
    columns: [
      column('customer_id', 'bigint', "The CRM's customer id."),
      column('full_name', 'string', 'first_name and last_name, separated by a space.'),
      column('email_masked', 'string', 'The first character, ***@ and the domain. Null when the customer has no email.', { nullable: true }),
      column('country_code', 'string', 'ISO 3166-1 alpha-2, upper case.'),
      column('region', 'string', 'The country\'s region from the country_region reference file.', { nullable: true }),
      column('active_policy_count', 'bigint', 'Policies in force on the as-of date: ACTIVE, and the date between start_date and end_date.'),
      column('total_annual_premium', 'decimal(18,2)', 'Annual premium of those policies: premium_amount × 12, 4 or 1 by billing frequency.', money),
      column('lifetime_paid', 'decimal(18,2)', "Sum of the customer's COMPLETED payments.", money),
      column('outstanding_amount', 'decimal(18,2)', 'Sum of PENDING and FAILED payments: billed and not paid.', money),
      column('overdue_amount', 'decimal(18,2)', 'The part of outstanding_amount whose due_date is before the as-of date.', money),
      column('claim_count', 'bigint', 'Every claim the customer filed, open or closed.'),
      column('total_claimed', 'decimal(18,2)', 'Sum of their claim_amount.', money),
      column('last_payment_at', 'timestamp', 'The latest payment_date of a received payment.', { nullable: true }),
      column('is_active_customer', 'boolean', 'active_policy_count ≥ 1. Q1 counts active customers with this.'),
    ],
  },
  {
    freshness: sampleFreshness(),
    name: 'claims_analytics',
    qualifiedName: 'lake.gold.claims_analytics',
    question: 'How many claims are filed, how many are approved, and how long do they take? (Q3, Q4)',
    datasetVersion: 1,
    owner: 'Data Engineering',
    grain: 'One row per (filed_month, policy_type, claim_type) with at least one claim',
    refresh: 'Daily, with the publish_gold run at 02:00 UTC',
    rowCount: 214,
    status: 'FRESH',
    inputs: ['silver.claims', 'silver.policies'],
    keyColumns: ['filed_month', 'policy_type', 'claim_type'],
    partitioning: 'filed_month',
    exclusions: [
      { label: 'orphan_claims', count: 12, reason: 'Claims on a policy Silver does not have' },
    ],
    columns: [
      column('filed_month', 'date', 'The UTC month of filed_at, as its first day.'),
      column('policy_type', 'string', 'The type of the claimed policy.'),
      column('claim_type', 'string', 'COLLISION, THEFT, FIRE and the rest, as filed.'),
      column('claim_count', 'bigint', 'Claims filed.'),
      column('total_claimed', 'decimal(18,2)', 'Sum of claim_amount.', money),
      column('total_approved', 'decimal(18,2)', 'Sum of approved_amount; a null amount counts as zero.', money),
      column('approval_rate', 'decimal(10,4)', '(APPROVED + PAID) ÷ (APPROVED + PAID + REJECTED). Null when nothing is decided yet.', ratio),
      column('avg_processing_days', 'decimal(10,2)', 'Mean of closed_at minus filed_at, over closed claims. Q4.', days),
      column('p50_processing_days', 'decimal(10,2)', 'The median of the same, interpolated.', days),
      column('p90_processing_days', 'decimal(10,2)', 'The 90th percentile of the same.', days),
      column('open_claims', 'bigint', 'Claims with no closed_at yet: never approved, rejected or paid.'),
    ],
  },
  {
    freshness: sampleFreshness({ asOf: '2026-12-14', publishedAt: '2026-12-14T02:05:38Z', snapshotId: 'sample-7712009348102934111' }),
    name: 'policy_performance',
    qualifiedName: 'lake.gold.policy_performance',
    question: 'How does each type of insurance do, month by month?',
    datasetVersion: 1,
    owner: 'Data Engineering',
    grain: 'One row per (month, policy_type), from the first month with coverage to the as-of month',
    refresh: 'Daily, with the publish_gold run at 02:00 UTC',
    rowCount: 55,
    status: 'STALE',
    inputs: ['silver.policies', 'silver.claims', 'silver.claim_status_events'],
    keyColumns: ['month', 'policy_type'],
    partitioning: null,
    exclusions: [
      { label: 'orphan_paid_claims', count: 4, reason: 'Paid claims on a policy Silver does not have' },
    ],
    columns: [
      column('month', 'date', 'The month, as its first day.'),
      column('policy_type', 'string', 'The type of insurance.'),
      column('active_policies', 'bigint', 'Policies covered on at least one day of the month.'),
      column('new_policies', 'bigint', 'Non-pending policies whose start_date is in the month.'),
      column('lapsed_policies', 'bigint', 'LAPSED policies last updated in the month.'),
      column('premium_written', 'decimal(18,2)', "Annual premium of the month's new policies.", money),
      column('premium_earned', 'decimal(18,2)', 'Annual premium × covered days in the month ÷ 365, summed exactly and rounded once.', money),
      column('claims_paid', 'decimal(18,2)', 'approved_amount of claims whose first PAID event is in the month.', money),
      column('loss_ratio', 'decimal(10,4)', 'claims_paid ÷ premium_earned. Null when nothing was earned.', ratio),
    ],
  },
  {
    freshness: sampleFreshness(),
    name: 'payment_delinquency',
    qualifiedName: 'lake.gold.payment_delinquency',
    question: 'Which payments are overdue on a given day, and by how long? (Q5)',
    datasetVersion: 1,
    owner: 'Data Engineering',
    grain: 'One row per overdue payment per as_of_date',
    refresh: 'Daily snapshot: a run replaces only its own day, so history accumulates',
    rowCount: 1_284,
    status: 'FRESH',
    inputs: ['silver.payments'],
    keyColumns: ['as_of_date', 'payment_id'],
    partitioning: 'as_of_date',
    exclusions: [],
    columns: [
      column('as_of_date', 'date', 'The day the snapshot answers for.'),
      column('customer_id', 'bigint', 'The customer the payment belongs to.'),
      column('policy_id', 'bigint', 'The policy the payment belongs to.'),
      column('payment_id', 'bigint', 'The payment.'),
      column('amount', 'decimal(18,2)', 'The amount due.', money),
      column('days_overdue', 'int', 'as_of_date minus due_date, in days (1 or more).', { unit: 'days' }),
      column('aging_bucket', 'string', '1-30, 31-60, 61-90 or 90+ days.'),
    ],
  },
];

/** The catalogue list: everything but the columns (A6 puts the columns on the one-dataset answer). */
export function datasetSummaries(): DatasetSummary[] {
  return DATASETS.map((dataset) => {
    const { columns: _columns, inputs: _inputs, keyColumns: _keyColumns, partitioning: _partitioning, ...summary } = dataset;
    return summary;
  });
}

export function datasets(): Dataset[] {
  return [...DATASETS];
}

export function datasetByName(name: string): Dataset | undefined {
  return DATASETS.find((dataset) => dataset.name === name);
}

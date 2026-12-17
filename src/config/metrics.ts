import type { MessageKey } from '@/lib/messages';

/**
 * Every metric's name, definition and home dataset (standards UI-32, UI-1).
 *
 * A chart, a card or a column heading uses `metrics.<name>.labelKey` for its label and puts
 * `definitionKey` behind an info button. The words match the Gold data dictionary
 * (docs/reference/gold.md) and spec §7.4.1, so the screen and the dictionary never disagree.
 */
export type GoldDataset =
  | 'gold.monthly_revenue_v2'
  | 'gold.claims_analytics'
  | 'gold.payment_delinquency'
  | 'gold.customer_360'
  | 'gold.policy_performance';

export type Metric = {
  readonly labelKey: MessageKey;
  readonly definitionKey: MessageKey;
  readonly dataset: GoldDataset;
  /** The column the number comes from, in the platform's own spelling. */
  readonly column: string;
};

export const metrics = {
  grossRevenue: {
    labelKey: 'metrics.grossRevenue.label',
    definitionKey: 'metrics.grossRevenue.definition',
    dataset: 'gold.monthly_revenue_v2',
    column: 'gross_revenue',
  },
  refunds: {
    labelKey: 'metrics.refunds.label',
    definitionKey: 'metrics.refunds.definition',
    dataset: 'gold.monthly_revenue_v2',
    column: 'refunds',
  },
  netRevenue: {
    labelKey: 'metrics.netRevenue.label',
    definitionKey: 'metrics.netRevenue.definition',
    dataset: 'gold.monthly_revenue_v2',
    column: 'net_revenue',
  },
  claimCount: {
    labelKey: 'metrics.claimCount.label',
    definitionKey: 'metrics.claimCount.definition',
    dataset: 'gold.claims_analytics',
    column: 'claim_count',
  },
  approvalRate: {
    labelKey: 'metrics.approvalRate.label',
    definitionKey: 'metrics.approvalRate.definition',
    dataset: 'gold.claims_analytics',
    column: 'approval_rate',
  },
  avgProcessingDays: {
    labelKey: 'metrics.avgProcessingDays.label',
    definitionKey: 'metrics.avgProcessingDays.definition',
    dataset: 'gold.claims_analytics',
    column: 'avg_processing_days',
  },
  p50ProcessingDays: {
    labelKey: 'metrics.p50ProcessingDays.label',
    definitionKey: 'metrics.p50ProcessingDays.definition',
    dataset: 'gold.claims_analytics',
    column: 'p50_processing_days',
  },
  p90ProcessingDays: {
    labelKey: 'metrics.p90ProcessingDays.label',
    definitionKey: 'metrics.p90ProcessingDays.definition',
    dataset: 'gold.claims_analytics',
    column: 'p90_processing_days',
  },
  openClaims: {
    labelKey: 'metrics.openClaims.label',
    definitionKey: 'metrics.openClaims.definition',
    dataset: 'gold.claims_analytics',
    column: 'open_claims',
  },
  overdueAmount: {
    labelKey: 'metrics.overdueAmount.label',
    definitionKey: 'metrics.overdueAmount.definition',
    dataset: 'gold.payment_delinquency',
    column: 'amount',
  },
  daysOverdue: {
    labelKey: 'metrics.daysOverdue.label',
    definitionKey: 'metrics.daysOverdue.definition',
    dataset: 'gold.payment_delinquency',
    column: 'days_overdue',
  },
  agingBucket: {
    labelKey: 'metrics.agingBucket.label',
    definitionKey: 'metrics.agingBucket.definition',
    dataset: 'gold.payment_delinquency',
    column: 'aging_bucket',
  },
  activeCustomers: {
    labelKey: 'metrics.activeCustomers.label',
    definitionKey: 'metrics.activeCustomers.definition',
    dataset: 'gold.customer_360',
    column: 'is_active_customer',
  },
  outstandingAmount: {
    labelKey: 'metrics.outstandingAmount.label',
    definitionKey: 'metrics.outstandingAmount.definition',
    dataset: 'gold.customer_360',
    column: 'outstanding_amount',
  },
  lossRatio: {
    labelKey: 'metrics.lossRatio.label',
    definitionKey: 'metrics.lossRatio.definition',
    dataset: 'gold.policy_performance',
    column: 'loss_ratio',
  },
} as const satisfies Record<string, Metric>;

export type MetricName = keyof typeof metrics;

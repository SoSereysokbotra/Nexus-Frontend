/**
 * The names this repository uses for the contract's types (standards UI-23).
 *
 * Every one is an alias of a generated type: nothing here is typed by hand, so a field the
 * contract does not have fails the build (UI-25). To change one of these, change
 * `contracts/data-api-v1.yaml` and run `pnpm generate:api`.
 */
import type { components } from './generated/data-api-v1';

type Schemas = components['schemas'];

export type Schema<K extends keyof Schemas> = Schemas[K];

// Shared value types (A2, A4, A5)
export type Freshness = Schema<'Freshness'>;
export type Money = Schema<'Money'>;
export type PageMeta = Schema<'PageMeta'>;
export type Exclusions = Schema<'Exclusions'>;
export type Problem = Schema<'Problem'>;

// Statuses (A7)
export type RunKind = Schema<'RunKind'>;
export type RunStatus = Schema<'RunStatus'>;
export type Severity = Schema<'Severity'>;
export type RuleCheck = Schema<'RuleCheck'>;
export type PolicyType = Schema<'PolicyType'>;
export type ClaimType = Schema<'ClaimType'>;
export type AgingBucket = Schema<'AgingBucket'>;
export type StreamStatus = Schema<'StreamStatus'>;
export type DatasetStatus = Schema<'DatasetStatus'>;

// Platform (A1)
export type PlatformSummary = Schema<'PlatformSummary'>;
export type GoldPublish = Schema<'GoldPublish'>;
export type RunSummary = Schema<'RunSummary'>;
export type RunDetail = Schema<'RunDetail'>;
export type RunPage = Schema<'RunPage'>;
export type RuleResult = Schema<'RuleResult'>;
export type QualityReport = Schema<'QualityReport'>;
export type StreamList = Schema<'StreamList'>;
export type StreamHealth = Schema<'StreamHealth'>;

// Datasets (A6)
export type DatasetColumn = Schema<'DatasetColumn'>;
export type DatasetSummary = Schema<'DatasetSummary'>;
export type Dataset = Schema<'Dataset'>;
export type DatasetList = Schema<'DatasetList'>;

// Business pages (A3, A4)
export type RevenueMonth = Schema<'RevenueMonth'>;
export type RevenueTotals = Schema<'RevenueTotals'>;
export type RevenueResponse = Schema<'RevenueResponse'>;
export type ClaimsRow = Schema<'ClaimsRow'>;
export type ClaimsByType = Schema<'ClaimsByType'>;
export type ClaimsTotals = Schema<'ClaimsTotals'>;
export type ClaimsResponse = Schema<'ClaimsResponse'>;
export type DelinquencyRow = Schema<'DelinquencyRow'>;
export type DelinquencyBucketTotal = Schema<'DelinquencyBucketTotal'>;
export type DelinquencyTotals = Schema<'DelinquencyTotals'>;
export type DelinquencyResponse = Schema<'DelinquencyResponse'>;
export type Customer360 = Schema<'Customer360'>;

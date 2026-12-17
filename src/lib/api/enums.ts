/**
 * The values of the contract's enums, as lists.
 *
 * The `satisfies` on each line ties the list to the generated type: a value the contract does
 * not have fails the build, and one the contract adds is caught by `tests/enums.test.ts`.
 *
 * `ClaimType` has no list here: since contract 1.1.0 it is an open code (a pattern, not an
 * enum), so a page shows a code it does not know as it is.
 */
import type {
  AgingBucket,
  DatasetStatus,
  PolicyType,
  RunKind,
  RunStatus,
  Severity,
  StreamStatus,
} from './types';
import type { GoldPublishStatus } from '../status';
import type { QuarantineStatus } from '../status';

export const RUN_KINDS = ['BRONZE_BATCH', 'SILVER'] as const satisfies readonly RunKind[];
export const RUN_STATUSES = ['RUNNING', 'COMMITTED', 'FAILED'] as const satisfies readonly RunStatus[];
export const SEVERITIES = ['error', 'warn'] as const satisfies readonly Severity[];
export const POLICY_TYPES = ['AUTO', 'HOME', 'HEALTH', 'LIFE', 'TRAVEL'] as const satisfies readonly PolicyType[];
export const AGING_BUCKETS = ['1-30', '31-60', '61-90', '90+'] as const satisfies readonly AgingBucket[];
export const STREAM_STATUSES = ['HEALTHY', 'DEGRADED', 'DOWN'] as const satisfies readonly StreamStatus[];
export const DATASET_STATUSES = ['FRESH', 'STALE', 'NEVER_PUBLISHED'] as const satisfies readonly DatasetStatus[];
export const GOLD_PUBLISH_STATUSES = [
  'PUBLISHED',
  'BLOCKED',
  'FAILED',
  'NEVER',
] as const satisfies readonly GoldPublishStatus[];
export const QUARANTINE_STATUSES = [
  'OPEN',
  'FIXED_AT_SOURCE',
  'ACCEPTED',
  'IGNORED',
] as const satisfies readonly QuarantineStatus[];

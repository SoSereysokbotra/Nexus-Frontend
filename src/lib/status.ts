/**
 * One map per kind of status (standards UI-1, UI-8).
 *
 * A page never asks "is this FAILED?" to pick a colour or a word. It hands the status of the
 * contract's enum to `<StatusBadge />`, which reads these maps. `shape` decides the look, so a
 * failure is the only filled black box and a healthy row has no box at all.
 */
import type { RunStatus, StreamStatus, DatasetStatus, Severity } from './api/types';
import type { IconName } from './icons';
import type { MessageKey } from './messages';

export type StatusShape = 'problem' | 'attention' | 'progress' | 'healthy' | 'unknown';

export type StatusAppearance = {
  readonly shape: StatusShape;
  readonly icon: IconName;
  readonly labelKey: MessageKey;
};

/** Bronze batches and Silver runs: `platform_meta.batch_runs.status`, `silver_runs.status`. */
export const runStatusMap: Record<RunStatus, StatusAppearance> = {
  RUNNING: { shape: 'progress', icon: 'running', labelKey: 'status.running' },
  COMMITTED: { shape: 'healthy', icon: 'passed', labelKey: 'status.committed' },
  FAILED: { shape: 'problem', icon: 'failed', labelKey: 'status.failed' },
};

/** `publish_gold`: the DQ gate of §8.5 can block a publish, which is a problem to act on. */
export type GoldPublishStatus = 'PUBLISHED' | 'BLOCKED' | 'FAILED' | 'NEVER';

export const goldPublishStatusMap: Record<GoldPublishStatus, StatusAppearance> = {
  PUBLISHED: { shape: 'healthy', icon: 'passed', labelKey: 'status.published' },
  BLOCKED: { shape: 'problem', icon: 'failed', labelKey: 'status.blocked' },
  FAILED: { shape: 'problem', icon: 'failed', labelKey: 'status.failed' },
  NEVER: { shape: 'unknown', icon: 'unknown', labelKey: 'status.never' },
};

/** `dq_results.severity` and the rule files: `error` quarantines the record. */
export const severityMap: Record<Severity, StatusAppearance> = {
  error: { shape: 'attention', icon: 'warning', labelKey: 'status.error' },
  warn: { shape: 'attention', icon: 'warning', labelKey: 'status.warn' },
};

/** A rule result: a rule that counted failures needs attention, one that counted none passed. */
export function ruleOutcome(failedCount: number): StatusAppearance {
  return failedCount > 0
    ? { shape: 'attention', icon: 'warning', labelKey: 'status.warning' }
    : { shape: 'healthy', icon: 'passed', labelKey: 'status.passed' };
}

/** Sample data from the stand-in server (UI-26): a notice, not a failure. */
export const sampleDataAppearance: StatusAppearance = {
  shape: 'attention',
  icon: 'info',
  labelKey: 'sampleData.bar',
};

/** Data the service could only answer with older data (UI-31, §7.6). */
export const staleAppearance: StatusAppearance = {
  shape: 'attention',
  icon: 'warning',
  labelKey: 'stale.title',
};

/** The streaming health check (§9.1). */
export const streamStatusMap: Record<StreamStatus, StatusAppearance> = {
  HEALTHY: { shape: 'healthy', icon: 'passed', labelKey: 'status.healthy' },
  DEGRADED: { shape: 'attention', icon: 'warning', labelKey: 'status.degraded' },
  DOWN: { shape: 'problem', icon: 'failed', labelKey: 'status.down' },
};

/** A Gold dataset's freshness, as the catalogue reports it. */
export const datasetStatusMap: Record<DatasetStatus, StatusAppearance> = {
  FRESH: { shape: 'healthy', icon: 'passed', labelKey: 'status.fresh' },
  STALE: { shape: 'attention', icon: 'warning', labelKey: 'status.stale' },
  NEVER_PUBLISHED: { shape: 'unknown', icon: 'unknown', labelKey: 'status.never' },
};

/** A quarantine record's `resolution_status` (§8.4). */
export type QuarantineStatus = 'OPEN' | 'FIXED_AT_SOURCE' | 'ACCEPTED' | 'IGNORED';

export const quarantineStatusMap: Record<QuarantineStatus, StatusAppearance> = {
  OPEN: { shape: 'attention', icon: 'warning', labelKey: 'status.quarantineOpen' },
  FIXED_AT_SOURCE: { shape: 'healthy', icon: 'passed', labelKey: 'status.quarantineFixed' },
  ACCEPTED: { shape: 'unknown', icon: 'info', labelKey: 'status.quarantineAccepted' },
  IGNORED: { shape: 'unknown', icon: 'info', labelKey: 'status.quarantineIgnored' },
};

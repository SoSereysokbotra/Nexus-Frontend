/**
 * Sample data-quality answers for `/v1/platform/quality` (A1, A7).
 *
 * The rules are the real ones: their ids, severities and check types come from
 * docs/reference/dq-rules/ and spec §8.2. Only the counts are sample data.
 */
import type { QualityReport, RuleCheck, RuleResult, Severity } from '../../src/lib/api/types';
import { sampleFreshness } from './freshness';

type RuleSeed = {
  readonly ruleId: string;
  readonly entity: string;
  readonly sourceSystem: string;
  readonly severity: Severity;
  readonly check: RuleCheck;
  /** How many records this rule quarantines (error) or counts (warn) in the sample day. */
  readonly failedCount: number;
};

const RULES: readonly RuleSeed[] = [
  { ruleId: 'CUS-001', entity: 'customers', sourceSystem: 'crm', severity: 'error', check: 'not_null', failedCount: 0 },
  { ruleId: 'CUS-002', entity: 'customers', sourceSystem: 'crm', severity: 'error', check: 'regex', failedCount: 14 },
  { ruleId: 'CUS-003', entity: 'customers', sourceSystem: 'crm', severity: 'error', check: 'expr', failedCount: 5 },
  { ruleId: 'CUS-004', entity: 'customers', sourceSystem: 'crm', severity: 'warn', check: 'exists_in', failedCount: 6 },
  { ruleId: 'CUS-005', entity: 'customers', sourceSystem: 'crm', severity: 'warn', check: 'unique', failedCount: 2 },
  { ruleId: 'POL-001', entity: 'policies', sourceSystem: 'policy', severity: 'error', check: 'expr', failedCount: 0 },
  { ruleId: 'POL-002', entity: 'policies', sourceSystem: 'policy', severity: 'error', check: 'expr', failedCount: 5 },
  { ruleId: 'POL-003', entity: 'policies', sourceSystem: 'policy', severity: 'error', check: 'expr', failedCount: 0 },
  { ruleId: 'POL-004', entity: 'policies', sourceSystem: 'policy', severity: 'warn', check: 'exists_in', failedCount: 3 },
  { ruleId: 'PAY-001', entity: 'payments', sourceSystem: 'payment', severity: 'error', check: 'expr', failedCount: 0 },
  { ruleId: 'PAY-002', entity: 'payments', sourceSystem: 'payment', severity: 'error', check: 'expr', failedCount: 0 },
  { ruleId: 'PAY-003', entity: 'payments', sourceSystem: 'payment', severity: 'error', check: 'expr', failedCount: 9 },
  { ruleId: 'PAY-004', entity: 'payments', sourceSystem: 'payment', severity: 'warn', check: 'exists_in', failedCount: 5 },
  { ruleId: 'CLM-001', entity: 'claims', sourceSystem: 'claims', severity: 'error', check: 'expr', failedCount: 0 },
  { ruleId: 'CLM-002', entity: 'claims', sourceSystem: 'claims', severity: 'error', check: 'expr', failedCount: 4 },
  { ruleId: 'CLM-003', entity: 'claims', sourceSystem: 'claims', severity: 'error', check: 'expr', failedCount: 0 },
  { ruleId: 'CLM-004', entity: 'claims', sourceSystem: 'claims', severity: 'warn', check: 'expr', failedCount: 11 },
  { ruleId: 'EVT-001', entity: 'policy_events', sourceSystem: 'policy', severity: 'warn', check: 'unique', failedCount: 0 },
  { ruleId: 'EVT-002', entity: 'policy_events', sourceSystem: 'policy', severity: 'error', check: 'expr', failedCount: 0 },
  { ruleId: 'EVT-003', entity: 'policy_events', sourceSystem: 'policy', severity: 'warn', check: 'expr', failedCount: 4 },
  { ruleId: 'EXT-001', entity: 'external_files', sourceSystem: 'external', severity: 'error', check: 'expr', failedCount: 0 },
  { ruleId: 'EXT-002', entity: 'country_region', sourceSystem: 'external', severity: 'error', check: 'expr', failedCount: 0 },
  { ruleId: 'ALL-001', entity: 'all', sourceSystem: 'platform', severity: 'error', check: 'expr', failedCount: 0 },
];

const ROWS_CHECKED: Readonly<Record<string, number>> = {
  customers: 48_210,
  policies: 96_480,
  payments: 312_940,
  claims: 41_870,
  policy_events: 88_320,
  external_files: 1_240,
  country_region: 249,
  all: 590_000,
};

const ENTITY_ERROR_RATE: Readonly<Record<string, number>> = {
  customers: 0.0004,
  policies: 0.0001,
  payments: 0.0001,
  claims: 0.0009,
  policy_events: 0.0002,
  external_files: 0.0004,
  country_region: 0,
  all: 0.0002,
};

let cache: QualityReport | undefined;

export function qualityReport(): QualityReport {
  if (cache !== undefined) return cache;
  const checkedAt = '2026-12-16T01:52:00Z';
  const rules: RuleResult[] = RULES.map((rule) => {
    const rows = ROWS_CHECKED[rule.entity] ?? 10_000;
    const passedCount = Math.max(rows - rule.failedCount, 0);
    const total = passedCount + rule.failedCount;
    return {
      ruleId: rule.ruleId,
      entity: rule.entity,
      sourceSystem: rule.sourceSystem,
      severity: rule.severity,
      check: rule.check,
      passedCount,
      failedCount: rule.failedCount,
      checkedAt,
      runId: null,
      failureRate: total === 0 ? null : Number((rule.failedCount / total).toFixed(6)),
    };
  });

  const byStatus = {
    OPEN: RULES.filter((rule) => rule.severity === 'error').reduce(
      (sum, rule) => sum + rule.failedCount,
      0,
    ),
    FIXED_AT_SOURCE: 412,
    ACCEPTED: 25,
    IGNORED: 8,
  };

  cache = {
    freshness: sampleFreshness(),
    rules,
    quarantine: { open: byStatus.OPEN, byStatus },
    gate: {
      threshold: 0.05,
      entities: Object.entries(ENTITY_ERROR_RATE).map(([entity, errorRate]) => ({
        entity,
        errorRate,
        blocked: errorRate > 0.05,
      })),
    },
  };
  return cache;
}

/**
 * Sample runs for `/v1/platform/runs` (A1, A5).
 *
 * Shapes follow `platform_meta.batch_runs` and `platform_meta.silver_runs`
 * (docs/reference/platform-meta/). Two days of hourly Bronze batches plus the Silver runs that
 * read them, with three failures and one run still going.
 */
import type { RunDetail, RunKind, RunStatus } from '../../src/lib/api/types';
import { sampleFreshness } from './freshness';
import { hex16, intBetween, seeded } from './random';

const SOURCES = [
  { sourceSystem: 'crm', entity: 'customers', errors: ['CUS-001', 'CUS-002'] },
  { sourceSystem: 'policy', entity: 'policies', errors: ['POL-001'] },
  { sourceSystem: 'payment', entity: 'payments', errors: ['PAY-001', 'PAY-003'] },
  { sourceSystem: 'claims', entity: 'claims', errors: ['CLM-001'] },
] as const;

const FAILURES = [
  { index: 5, errorCode: 'SOURCE_TIMEOUT', error: 'claims API did not answer within 30 s after 3 retries' },
  { index: 17, errorCode: 'CURSOR_LOST', error: 'claims API returned a cursor that does not belong to this window' },
  { index: 29, errorCode: 'DQ_GATE_BLOCKED', error: 'error-severity rejection rate 0.071 is over the 0.05 gate' },
] as const;

function isoAt(hoursAgo: number, offsetMinutes = 0): string {
  const end = Date.parse('2026-12-16T02:00:00Z');
  return new Date(end - hoursAgo * 3_600_000 - offsetMinutes * 60_000).toISOString();
}

function bronzeRun(index: number, next: () => number): RunDetail {
  const source = SOURCES[index % SOURCES.length];
  if (source === undefined) throw new Error('no source');
  const failure = FAILURES.find((item) => item.index === index);
  const running = index === 0;
  const status: RunStatus = running ? 'RUNNING' : failure === undefined ? 'COMMITTED' : 'FAILED';
  const hoursAgo = index + 1;
  const startedAt = isoAt(hoursAgo, 0);
  return {
    freshness: sampleFreshness(),
    runId: hex16(seeded(1000 + index)),
    kind: 'BRONZE_BATCH' satisfies RunKind,
    status,
    sourceSystem: source.sourceSystem,
    entity: source.entity,
    startedAt,
    finishedAt: running ? null : isoAt(hoursAgo, -2),
    attempt: index === 17 ? 2 : 1,
    rowCount: status === 'COMMITTED' ? intBetween(next, 120, 4800) : status === 'RUNNING' ? null : intBetween(next, 0, 90),
    errorCode: failure?.errorCode ?? null,
    windowStart: isoAt(hoursAgo + 1, 0),
    windowEnd: startedAt,
    contractVersion: 3,
    bytes: status === 'COMMITTED' ? intBetween(next, 40_000, 1_200_000) : null,
    files: status === 'COMMITTED' ? intBetween(next, 1, 6) : null,
    rowsUpserted: null,
    rowsQuarantined: null,
    rowsDropped: null,
    fullRebuild: null,
    cursor: null,
    pipelineRunId: `scheduled__2026-12-16T0${index % 10}:00:00+00:00`,
    error: failure?.error ?? null,
    dq:
      status === 'COMMITTED'
        ? [
            {
              ruleId: source.errors[0] ?? 'ALL-001',
              entity: source.entity,
              sourceSystem: source.sourceSystem,
              severity: 'error',
              check: 'expr',
              passedCount: intBetween(next, 900, 4800),
              failedCount: index % 7 === 0 ? intBetween(next, 1, 9) : 0,
              checkedAt: startedAt,
              runId: hex16(seeded(1000 + index)),
              failureRate: index % 7 === 0 ? 0.002 : 0,
            },
          ]
        : [],
    sourceBatches: null,
  };
}

function silverRuns(next: () => number): RunDetail[] {
  return SOURCES.map((source, position) => {
    const index = 40 + position;
    const startedAt = isoAt(position + 1, 12);
    const quarantined = position === 2 ? 37 : intBetween(next, 0, 14);
    const upserted = intBetween(next, 4200, 47_000);
    return {
      freshness: sampleFreshness(),
      runId: hex16(seeded(2000 + index)),
      kind: 'SILVER' satisfies RunKind,
      status: 'COMMITTED' as const,
      sourceSystem: source.sourceSystem,
      entity: `${source.sourceSystem}.${source.entity}`,
      startedAt,
      finishedAt: isoAt(position + 1, 4),
      attempt: 1,
      rowCount: upserted,
      errorCode: null,
      windowStart: isoAt(position + 2, 0),
      windowEnd: isoAt(position + 1, 0),
      contractVersion: 3,
      bytes: null,
      files: null,
      rowsUpserted: upserted,
      rowsQuarantined: quarantined,
      rowsDropped: intBetween(next, 0, 6),
      fullRebuild: false,
      cursor: null,
      pipelineRunId: 'build_silver__2026-12-16T01:15:00+00:00',
      error: null,
      dq: [
        {
          ruleId: source.errors[0] ?? 'ALL-001',
          entity: source.entity,
          sourceSystem: source.sourceSystem,
          severity: 'error',
          check: 'expr',
          passedCount: upserted,
          failedCount: quarantined,
          checkedAt: startedAt,
          runId: hex16(seeded(2000 + index)),
          failureRate: Number((quarantined / (upserted + quarantined)).toFixed(4)),
        },
      ],
      sourceBatches: [hex16(seeded(1000 + position)), hex16(seeded(1004 + position))],
    };
  });
}

let cache: RunDetail[] | undefined;

/** Every sample run, newest first, as the list endpoint serves them. */
export function allRuns(): RunDetail[] {
  if (cache === undefined) {
    const next = seeded(7);
    const bronze = Array.from({ length: 36 }, (_unused, index) => bronzeRun(index, next));
    cache = [...bronze, ...silverRuns(next)].sort((a, b) =>
      a.startedAt < b.startedAt ? 1 : a.startedAt > b.startedAt ? -1 : 0,
    );
  }
  return cache;
}

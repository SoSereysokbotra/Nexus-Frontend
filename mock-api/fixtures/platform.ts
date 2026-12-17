/**
 * The Overview's one answer, for `/v1/platform/summary` (A1).
 *
 * Every count is made here, on the serving side, so the Overview page reads numbers rather than
 * adding them up (standards UI-30). The runs, datasets, streams and quarantine are the sample
 * fixtures, so the Overview always agrees with the pages it links to.
 */
import type { PlatformSummary, RunSummary } from '../../src/lib/api/types';
import { datasets } from './datasets';
import { sampleFreshness } from './freshness';
import { allRuns } from './runs';
import { qualityReport } from './quality';
import { streams } from './streams';

function toSummary(run: ReturnType<typeof allRuns>[number]): RunSummary {
  return {
    runId: run.runId,
    kind: run.kind,
    status: run.status,
    sourceSystem: run.sourceSystem,
    entity: run.entity,
    startedAt: run.startedAt,
    finishedAt: run.finishedAt,
    attempt: run.attempt,
    rowCount: run.rowCount,
    errorCode: run.errorCode,
  };
}

export function platformSummary(): PlatformSummary {
  const runs = allRuns();
  const since = Date.parse('2026-12-15T02:00:00Z');
  const last24h = runs.filter((run) => Date.parse(run.startedAt) >= since);
  const failures = last24h.filter((run) => run.status === 'FAILED');
  const lastFailure = failures[0];
  const catalogue = datasets();
  const streamList = streams();
  const quarantine = qualityReport().quarantine;
  const freshness = sampleFreshness();

  return {
    freshness,
    generatedAt: '2026-12-16T02:06:00Z',
    runsLast24h: {
      total: last24h.length,
      committed: last24h.filter((run) => run.status === 'COMMITTED').length,
      failed: failures.length,
      running: last24h.filter((run) => run.status === 'RUNNING').length,
      lastFailure: lastFailure === undefined ? null : toSummary(lastFailure),
    },
    lastGoldPublish: {
      status: 'PUBLISHED',
      runId: 'c9f2a41be07d5582',
      publishedAt: freshness.publishedAt,
      asOf: freshness.asOf,
      datasetCount: catalogue.length,
      blockedReason: null,
    },
    datasets: {
      total: catalogue.length,
      fresh: catalogue.filter((dataset) => dataset.status === 'FRESH').length,
      stale: catalogue.filter((dataset) => dataset.status === 'STALE').length,
      neverPublished: catalogue.filter((dataset) => dataset.status === 'NEVER_PUBLISHED').length,
    },
    streams: {
      total: streamList.length,
      healthy: streamList.filter((stream) => stream.status === 'HEALTHY').length,
      degraded: streamList.filter((stream) => stream.status === 'DEGRADED').length,
      down: streamList.filter((stream) => stream.status === 'DOWN').length,
    },
    openQuarantine: {
      total: quarantine.open,
      byStatus: quarantine.byStatus,
    },
  };
}

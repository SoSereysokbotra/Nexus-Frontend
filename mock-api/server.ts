/**
 * The stand-in server (standards UI-26, PLAN.md "How frontend and backend stay out of each other's way").
 *
 * It answers every endpoint of contracts/data-api-v1.yaml in that shape, from the sample
 * fixtures beside it. It runs on the laptop only, from `pnpm mock`, and it is outside `src/`:
 * no sample number lives inside the site.
 *
 * Not a model of the real service. It pages, filters and sorts so a page can be built against
 * it, and it returns `problem+json` for the failures a page must handle. Deleting
 * `data-api-service` from the frontend's work means changing `DATA_API_URL`.
 *
 * Usage: pnpm mock [--port 8080] [--key local-analyst-key] [--scenario default|empty|error|stale|slow]
 */
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';

import { AGING_BUCKETS, POLICY_TYPES, RUN_KINDS, RUN_STATUSES, SEVERITIES } from '../src/lib/api/enums';
import type {
  AgingBucket,
  Dataset,
  DatasetSummary,
  DelinquencyRow,
  PageMeta,
  Problem,
  RevenueMonth,
} from '../src/lib/api/types';
import { claimsResponse, allClaimsRows } from './fixtures/claims';
import { customer360 } from './fixtures/customers';
import { datasetByName, datasets, datasetSummaries } from './fixtures/datasets';
import {
  allDelinquencyRows,
  delinquencyResponse,
  DELINQUENCY_AS_OF,
} from './fixtures/delinquency';
import { platformSummary } from './fixtures/platform';
import { qualityReport } from './fixtures/quality';
import { allRevenueRows, revenueResponse } from './fixtures/revenue';
import { allRuns } from './fixtures/runs';
import { streams } from './fixtures/streams';

type Scenario = 'default' | 'empty' | 'error' | 'stale' | 'slow';

const SCENARIOS: readonly Scenario[] = ['default', 'empty', 'error', 'stale', 'slow'];

type Options = {
  readonly port: number;
  readonly key: string;
  readonly scenario: Scenario;
};

function readOptions(argv: readonly string[]): Options {
  let port = Number(process.env.MOCK_API_PORT ?? 8080);
  let key = process.env.MOCK_API_KEY ?? 'local-analyst-key';
  let scenario: Scenario = 'default';
  for (let index = 0; index < argv.length; index += 1) {
    const flag = argv[index];
    const value = argv[index + 1];
    if (flag === '--port' && value !== undefined) {
      port = Number(value);
      index += 1;
    } else if (flag === '--key' && value !== undefined) {
      key = value;
      index += 1;
    } else if (flag === '--scenario' && value !== undefined) {
      if (!SCENARIOS.includes(value as Scenario)) {
        throw new Error(`--scenario must be one of ${SCENARIOS.join(', ')}`);
      }
      scenario = value as Scenario;
      index += 1;
    }
  }
  if (!Number.isInteger(port) || port <= 0 || port > 65535) {
    throw new Error('--port must be a number between 1 and 65535');
  }
  return { port, key, scenario };
}

// ------------------------------------------------------------------ answers

function isOneOf<T extends string>(value: string, allowed: readonly T[]): value is T {
  return (allowed as readonly string[]).includes(value);
}

function pageOf<T>(rows: readonly T[], page: number, pageSize: number): { items: T[]; meta: PageMeta } {
  const totalItems = rows.length;
  const totalPages = totalItems === 0 ? 0 : Math.ceil(totalItems / pageSize);
  const start = (page - 1) * pageSize;
  return {
    items: rows.slice(start, start + pageSize),
    meta: { page, pageSize, totalItems, totalPages },
  };
}

function sortRows<T>(rows: readonly T[], field: string, direction: string): T[] {
  const sign = direction === 'asc' ? 1 : -1;
  return [...rows].sort((a, b) => {
    const left = String((a as Record<string, unknown>)[field] ?? '');
    const right = String((b as Record<string, unknown>)[field] ?? '');
    return left < right ? -sign : left > right ? sign : 0;
  });
}

type Answer = { readonly status: number; readonly body: unknown; readonly stale?: boolean };

function problem(status: number, title: string, extra: Partial<Problem> = {}): Answer {
  return {
    status,
    body: {
      type: 'about:blank',
      title,
      status,
      detail: null,
      instance: null,
      code: null,
      field: null,
      ...extra,
    } satisfies Problem,
  };
}

function badFilter(field: string, allowed: readonly string[]): Answer {
  return problem(400, 'Invalid query parameter', {
    type: 'https://nexus/problems/bad-filter',
    code: 'BAD_FILTER',
    field,
    detail: `expected one of ${allowed.join(', ')}`,
  });
}

// ------------------------------------------------------------------ endpoints

function runsAnswer(query: URLSearchParams): Answer {
  const kind = query.get('kind');
  const status = query.get('status');
  const sourceSystem = query.get('sourceSystem');
  const entity = query.get('entity');
  const from = query.get('from');
  const to = query.get('to');

  if (kind !== null && !isOneOf(kind, RUN_KINDS)) return badFilter('kind', RUN_KINDS);
  if (status !== null && !isOneOf(status, RUN_STATUSES)) return badFilter('status', RUN_STATUSES);

  const sortRaw = query.get('sort') ?? 'startedAt:desc';
  const [sortField = 'startedAt', sortDirection = 'desc'] = sortRaw.split(':');
  if (!/^(startedAt|finishedAt|status):(asc|desc)$/.test(sortRaw)) {
    return badFilter('sort', ['startedAt:desc', 'finishedAt:desc', 'status:asc']);
  }

  let rows = allRuns().map((run) => ({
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
  }));

  if (kind !== null) rows = rows.filter((run) => run.kind === kind);
  if (status !== null) rows = rows.filter((run) => run.status === status);
  if (sourceSystem !== null) rows = rows.filter((run) => run.sourceSystem === sourceSystem);
  if (entity !== null) rows = rows.filter((run) => run.entity.endsWith(entity));
  if (from !== null) rows = rows.filter((run) => Date.parse(run.startedAt) >= Date.parse(from));
  if (to !== null) rows = rows.filter((run) => Date.parse(run.startedAt) < Date.parse(to));

  rows = sortRows(rows, sortField, sortDirection);
  const page = pageOf(rows, pageNumber(query), pageSizeNumber(query));
  return {
    status: 200,
    body: {
      freshness: platformSummary().freshness,
      items: page.items,
      page: page.meta,
      appliedSort: sortRaw,
    },
  };
}

function revenueAnswer(query: URLSearchParams): Answer {
  const policyType = query.get('policyType');
  if (policyType !== null && !isOneOf(policyType, POLICY_TYPES)) {
    return badFilter('policyType', POLICY_TYPES);
  }
  const from = query.get('from');
  const to = query.get('to');
  let rows: RevenueMonth[] = allRevenueRows();
  if (policyType !== null) rows = rows.filter((row) => row.policyType === policyType);
  if (from !== null) rows = rows.filter((row) => row.revenueMonth >= from);
  if (to !== null) rows = rows.filter((row) => row.revenueMonth <= to);
  return { status: 200, body: revenueResponse(rows) };
}

function claimsAnswer(query: URLSearchParams): Answer {
  const policyType = query.get('policyType');
  if (policyType !== null && !isOneOf(policyType, POLICY_TYPES)) {
    return badFilter('policyType', POLICY_TYPES);
  }
  const month = query.get('month');
  let rows = allClaimsRows();
  if (policyType !== null) rows = rows.filter((row) => row.policyType === policyType);
  if (month !== null) rows = rows.filter((row) => row.filedMonth === month);
  return { status: 200, body: claimsResponse(rows) };
}

function delinquencyAnswer(query: URLSearchParams): Answer {
  const bucket = query.get('bucket');
  const policyType = query.get('policyType');
  if (bucket !== null && !isOneOf(bucket, AGING_BUCKETS)) return badFilter('bucket', AGING_BUCKETS);
  if (policyType !== null && !isOneOf(policyType, POLICY_TYPES)) {
    return badFilter('policyType', POLICY_TYPES);
  }
  const asOf = query.get('asOf');
  if (asOf !== null && asOf !== DELINQUENCY_AS_OF) {
    return problem(404, 'No snapshot for that day', {
      type: 'https://nexus/problems/no-snapshot',
      code: 'NO_SNAPSHOT',
      detail: `the sample holds only ${DELINQUENCY_AS_OF}`,
      field: 'asOf',
    });
  }
  const sortRaw = query.get('sort') ?? 'daysOverdue:desc';
  if (!/^(daysOverdue|amount):(asc|desc)$/.test(sortRaw)) {
    return badFilter('sort', ['daysOverdue:desc', 'amount:desc']);
  }
  const [sortField = 'daysOverdue', sortDirection = 'desc'] = sortRaw.split(':');

  let rows: DelinquencyRow[] = allDelinquencyRows();
  if (bucket !== null) rows = rows.filter((row) => row.agingBucket === (bucket as AgingBucket));
  if (policyType !== null) rows = rows.filter((row) => row.policyType === policyType);

  const sortKey = (row: DelinquencyRow): string =>
    sortField === 'amount' ? String(row.amount.amount ?? '0').padStart(20, '0') : String(row.daysOverdue).padStart(6, '0');
  const sign = sortDirection === 'asc' ? 1 : -1;
  rows = [...rows].sort((a, b) => (sortKey(a) < sortKey(b) ? -sign : sortKey(a) > sortKey(b) ? sign : 0));

  const page = pageOf(rows, pageNumber(query), pageSizeNumber(query));
  return { status: 200, body: delinquencyResponse(page.items, page.meta, sortRaw) };
}

function pageNumber(query: URLSearchParams): number {
  const value = Number(query.get('page') ?? '1');
  return Number.isInteger(value) && value >= 1 ? value : 1;
}

function pageSizeNumber(query: URLSearchParams): number {
  const value = Number(query.get('pageSize') ?? '50');
  if (!Number.isInteger(value) || value < 1) return 50;
  return Math.min(value, 200);
}

function emptyAnswer(path: string): Answer {
  const summary = platformSummary();
  if (path === '/v1/platform/summary') {
    return {
      status: 200,
      body: {
        ...summary,
        runsLast24h: { total: 0, committed: 0, failed: 0, running: 0, lastFailure: null },
        lastGoldPublish: {
          status: 'NEVER',
          runId: null,
          publishedAt: null,
          asOf: null,
          datasetCount: 0,
          blockedReason: null,
        },
        datasets: { total: 0, fresh: 0, stale: 0, neverPublished: 0 },
        streams: { total: 0, healthy: 0, degraded: 0, down: 0 },
        openQuarantine: { total: 0, byStatus: { OPEN: 0 } },
      },
    };
  }
  if (path === '/v1/platform/runs') {
    return {
      status: 200,
      body: {
        freshness: summary.freshness,
        items: [],
        page: { page: 1, pageSize: 25, totalItems: 0, totalPages: 0 },
        appliedSort: 'startedAt:desc',
      },
    };
  }
  if (path === '/v1/platform/streams') {
    return { status: 200, body: { freshness: summary.freshness, items: [] } };
  }
  if (path === '/v1/datasets') {
    return { status: 200, body: { freshness: summary.freshness, items: [] } };
  }
  if (path === '/v1/revenue/monthly') {
    return {
      status: 200,
      body: {
        freshness: summary.freshness,
        items: [],
        totals: {
          from: '2026-12-01',
          to: '2026-12-01',
          monthCount: 0,
          completedPaymentCount: 0,
          grossRevenue: { amount: '0.00', currency: 'USD' },
          refunds: { amount: '0.00', currency: 'USD' },
          netRevenue: { amount: '0.00', currency: 'USD' },
        },
        exclusions: [],
      },
    };
  }
  if (path === '/v1/claims/analytics') {
    return {
      status: 200,
      body: {
        freshness: summary.freshness,
        items: [],
        totals: {
          claimCount: 0,
          totalClaimed: { amount: '0.00', currency: 'USD' },
          totalApproved: { amount: '0.00', currency: 'USD' },
          approvalRate: null,
          avgProcessingDays: null,
          p50ProcessingDays: null,
          p90ProcessingDays: null,
          openClaims: 0,
          byType: [],
        },
        exclusions: [],
      },
    };
  }
  if (path === '/v1/delinquency') {
    return {
      status: 200,
      body: {
        freshness: summary.freshness,
        asOfDate: DELINQUENCY_AS_OF,
        items: [],
        page: { page: 1, pageSize: 25, totalItems: 0, totalPages: 0 },
        totals: {
          asOfDate: DELINQUENCY_AS_OF,
          paymentCount: 0,
          amount: { amount: '0.00', currency: 'USD' },
          buckets: [],
        },
        appliedSort: 'daysOverdue:desc',
      },
    };
  }
  return { status: 200, body: { freshness: summary.freshness, rules: [], quarantine: { open: 0, byStatus: { OPEN: 0 } }, gate: { threshold: 0.05, entities: [] } } };
}

function staleAnswer(body: unknown): Answer {
  if (typeof body !== 'object' || body === null || !('freshness' in body)) {
    return { status: 200, body, stale: true };
  }
  const record = body as { freshness: Record<string, unknown> };
  return {
    status: 200,
    stale: true,
    body: {
      ...record,
      freshness: {
        ...record.freshness,
        asOf: '2026-12-14',
        publishedAt: '2026-12-14T02:05:38Z',
        stale: true,
        staleReason: 'Trino did not answer, so the last cached snapshot is shown',
      },
    },
  };
}

function route(path: string, query: URLSearchParams, scenario: Scenario): Answer {
  if (scenario === 'error') {
    return problem(503, 'Service unavailable', {
      type: 'https://nexus/problems/unavailable',
      code: 'TRINO_UNAVAILABLE',
      detail: 'Trino did not answer within the budget; no partial answer is returned',
    });
  }
  if (scenario === 'empty' && path !== '/v1/platform/quality') {
    return emptyAnswer(path);
  }

  const answer = resolve(path, query);
  return scenario === 'stale' && answer.status === 200 ? staleAnswer(answer.body) : answer;
}

function resolve(path: string, query: URLSearchParams): Answer {
  if (path === '/v1/platform/summary') return { status: 200, body: platformSummary() };
  if (path === '/v1/platform/runs') return runsAnswer(query);
  if (path === '/v1/platform/quality') return { status: 200, body: qualityReport() };
  if (path === '/v1/platform/streams') {
    return { status: 200, body: { freshness: platformSummary().freshness, items: streams() } };
  }
  if (path === '/v1/datasets') {
    const items: DatasetSummary[] = datasetSummaries();
    return { status: 200, body: { freshness: platformSummary().freshness, items } };
  }
  if (path === '/v1/revenue/monthly') return revenueAnswer(query);
  if (path === '/v1/claims/analytics') return claimsAnswer(query);
  if (path === '/v1/delinquency') return delinquencyAnswer(query);

  const runMatch = /^\/v1\/platform\/runs\/(?<runId>[^/]+)$/.exec(path);
  if (runMatch?.groups?.runId !== undefined) {
    const runId = decodeURIComponent(runMatch.groups.runId);
    const run = allRuns().find((item) => item.runId === runId);
    return run === undefined
      ? problem(404, 'Not found', { type: 'https://nexus/problems/not-found', code: 'RUN_NOT_FOUND' })
      : { status: 200, body: run };
  }

  const datasetMatch = /^\/v1\/datasets\/(?<name>[^/]+)$/.exec(path);
  if (datasetMatch?.groups?.name !== undefined) {
    const dataset: Dataset | undefined = datasetByName(decodeURIComponent(datasetMatch.groups.name));
    return dataset === undefined
      ? problem(404, 'Not found', { type: 'https://nexus/problems/not-found', code: 'DATASET_NOT_FOUND' })
      : { status: 200, body: dataset };
  }

  const customerMatch = /^\/v1\/customers\/(?<id>\d+)\/360$/.exec(path);
  if (customerMatch?.groups?.id !== undefined) {
    const id = Number(customerMatch.groups.id);
    return id > 0 && id < 1_000_000
      ? { status: 200, body: customer360(id) }
      : problem(404, 'Not found', { type: 'https://nexus/problems/not-found', code: 'CUSTOMER_NOT_FOUND' });
  }

  return problem(404, 'No such endpoint', { type: 'https://nexus/problems/no-endpoint', code: 'NO_ENDPOINT' });
}

// ------------------------------------------------------------------ server

function send(response: ServerResponse, answer: Answer): void {
  const contentType =
    answer.status >= 400 ? 'application/problem+json; charset=utf-8' : 'application/json; charset=utf-8';
  const headers: Record<string, string> = {
    'Content-Type': contentType,
    'Cache-Control': 'no-store',
    'X-Sample-Data': 'true',
  };
  if (answer.stale === true) headers.Warning = 'stale';
  response.writeHead(answer.status, headers);
  response.end(JSON.stringify(answer.body));
}

async function handle(request: IncomingMessage, response: ServerResponse, options: Options): Promise<void> {
  const method = request.method ?? 'GET';
  const url = new URL(request.url ?? '/', `http://localhost:${options.port}`);
  const path = url.pathname.replace(/\/+$/, '') || '/';

  if (path === '/health') {
    response.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    response.end(JSON.stringify({ status: 'ok', scenario: options.scenario }));
    return;
  }

  if (method !== 'GET') {
    send(
      response,
      problem(405, 'Method not allowed', {
        type: 'https://nexus/problems/read-only',
        code: 'READ_ONLY',
        detail: 'the Data API is read-only (§7.6)',
      }),
    );
    return;
  }

  if (request.headers['x-api-key'] !== options.key) {
    send(
      response,
      problem(401, 'Missing or unknown API key', {
        type: 'https://nexus/problems/unauthorized',
        code: 'INVALID_API_KEY',
      }),
    );
    return;
  }

  if (options.scenario === 'slow') {
    await new Promise((resolve) => setTimeout(resolve, 3_000));
  }

  send(response, route(path, url.searchParams, options.scenario));
}

function main(): void {
  const options = readOptions(process.argv.slice(2));
  const server = createServer((request, response) => {
    handle(request, response, options).catch((error: unknown) => {
      console.error('mock-api failed to answer', error);
      send(response, problem(500, 'The stand-in server failed', { code: 'MOCK_FAILED' }));
    });
  });
  server.listen(options.port, () => {
    console.log(
      `mock-api listening on http://localhost:${options.port} (scenario: ${options.scenario}). ` +
        'Sample data, marked as such in every answer.',
    );
    console.log(`Point the site at it: DATA_API_URL=http://localhost:${options.port} DATA_API_KEY=${options.key}`);
  });
}

main();

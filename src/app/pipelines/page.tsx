import { apiGet } from '@/lib/api';
import { t } from '@/lib/messages';
import { runStatusMap } from '@/lib/status';
import { parseSort } from '@/lib/sort';
import { limits } from '@/config/limits';
import { PageHeader } from '@/components/shared/page-header';
import { SampleDataBar } from '@/components/shared/freshness-note';
import { Card, CardBody } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';
import { Table, type Column } from '@/components/ui/table';
import { Count, DateTime } from '@/components/ui/numbers';
import { ErrorState, EmptyState } from '@/components/ui/states';
import Link from 'next/link';
import { UrlPagination } from '@/components/shared/url-pagination';
import type { RunSummary, RunStatus, RunKind } from '@/lib/api/types';
import { PipelinesFilters } from '@/features/pipelines/filters';

type Search = Record<string, string | string[] | undefined>;

function one(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

export default async function PipelinesPage({ searchParams }: { readonly searchParams: Promise<Search> }) {
  const raw = await searchParams;
  const kind = one(raw.kind);
  const status = one(raw.status);
  const sourceSystem = one(raw.sourceSystem);
  const entity = one(raw.entity);
  const from = one(raw.from);
  const to = one(raw.to);
  const sort = parseSort(one(raw.sort), ['startedAt', 'finishedAt', 'status'], { field: 'startedAt', direction: 'desc' });
  const page = Number(one(raw.page) ?? '1');
  const pageSize = Number(one(raw.pageSize) ?? String(limits.tablePageSize));

  const result = await apiGet({
    path: '/v1/platform/runs',
    query: {
      kind: kind as RunKind | undefined,
      status: status as RunStatus | undefined,
      sourceSystem,
      entity,
      from,
      to,
      sort: `${sort.field}:${sort.direction}`,
      page: Number.isFinite(page) && page > 0 ? page : 1,
      pageSize: Number.isFinite(pageSize) && pageSize > 0 ? Math.min(pageSize, limits.tablePageSizeMax) : limits.tablePageSize,
    },
  });

  if (!result.ok) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={t('pipelines.title')} question={t('pipelines.question')} />
        <ErrorState message={t(result.problem.messageKey, result.problem.values)} nextStep={t('errors.nextStepService')} />
      </div>
    );
  }

  const data = result.data;
  const rows = data.items;

  const columns: readonly Column<RunSummary>[] = [
    {
      key: 'runId',
      header: t('pipelines.columns.runId'),
      width: 'wide',
      render: (row) => (
        <Link href={`/pipelines/${encodeURIComponent(row.runId)}`} className="font-mono text-xs text-foreground underline-offset-2 hover:underline">
          {row.runId}
        </Link>
      ),
    },
    { key: 'kind', header: t('pipelines.columns.kind'), render: (row) => row.kind },
    {
      key: 'status',
      header: t('pipelines.columns.status'),
      render: (row) => <StatusBadge appearance={runStatusMap[row.status]} />,
    },
    { key: 'source', header: t('pipelines.columns.source'), render: (row) => row.sourceSystem },
    { key: 'entity', header: t('pipelines.columns.entity'), render: (row) => row.entity },
    { key: 'started', header: t('pipelines.columns.started'), render: (row) => <DateTime at={row.startedAt} /> },
    {
      key: 'duration',
      header: t('pipelines.columns.duration'),
      align: 'right',
      render: (row) =>
        row.finishedAt === null ? (
          <span className="text-foreground-muted">–</span>
        ) : (
          <span className="tabular-nums">
            {Math.max(0, Math.round((Date.parse(row.finishedAt as string) - Date.parse(row.startedAt)) / 1000))}s
          </span>
        ),
    },
    { key: 'rows', header: t('pipelines.columns.rows'), align: 'right', render: (row) => <Count count={row.rowCount} /> },
  ];

  const currentSort = { field: sort.field, direction: sort.direction };


  return (
    <div className="flex flex-col gap-6">
      <SampleDataBar freshness={data.freshness} />
      <PageHeader title={t('pipelines.title')} question={t('pipelines.question')} freshness={data.freshness} />
      <Card>
        <CardBody>
          <PipelinesFilters />
        </CardBody>
      </Card>
      {rows.length === 0 ? (
        <EmptyState title={t('pipelines.empty')} />
      ) : (
        <Card>
          <CardBody className="p-0">
            <Table
              caption={t('pipelines.title')}
              columns={columns}
              rows={rows}
              rowKey={(row) => row.runId}
              sort={currentSort}
              emptyMessage={t('pipelines.empty')}
            />
            <UrlPagination page={data.page} basePath="/pipelines" />
          </CardBody>
        </Card>
      )}
    </div>
  );
}

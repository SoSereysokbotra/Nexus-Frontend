import type { ReactNode } from 'react';
import { apiGet } from '@/lib/api';
import { t } from '@/lib/messages';
import { runStatusMap } from '@/lib/status';
import { PageHeader } from '@/components/shared/page-header';
import { SampleDataBar } from '@/components/shared/freshness-note';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';
import { Count, DateTime } from '@/components/ui/numbers';
import { ErrorState } from '@/components/ui/states';
import { Table, type Column } from '@/components/ui/table';
import type { RunDetail, RuleResult } from '@/lib/api/types';

type Search = { runId: string };

export default async function RunDetailPage({ params }: { readonly params: Promise<Search> }) {
  const { runId } = await params;
  const result = await apiGet({ path: '/v1/platform/runs/{runId}', fill: { runId }, id: runId });

  if (!result.ok) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={t('pipelines.detail.title', { id: runId })} question={t('pipelines.detail.question')} />
        <ErrorState
          message={t(result.problem.messageKey, result.problem.values)}
          nextStep={result.problem.kind === 'notFound' ? t('pipelines.detail.notFound', { id: runId }) : t('errors.nextStepService')}
        />
      </div>
    );
  }

  const run: RunDetail = result.data;
  const fields: Array<[string, ReactNode]> = [
    [t('pipelines.detail.fields.kind'), run.kind],
    [t('pipelines.detail.fields.status'), <StatusBadge appearance={runStatusMap[run.status]} />],
    [t('pipelines.detail.fields.sourceSystem'), run.sourceSystem],
    [t('pipelines.detail.fields.entity'), run.entity],
    [t('pipelines.detail.fields.startedAt'), <DateTime at={run.startedAt} />],
    [t('pipelines.detail.fields.finishedAt'), <DateTime at={run.finishedAt} />],
    [t('pipelines.detail.fields.attempt'), run.attempt],
    [t('pipelines.detail.fields.rowCount'), <Count count={run.rowCount} />],
    [t('pipelines.detail.fields.bytes'), <Count count={run.bytes} />],
    [t('pipelines.detail.fields.files'), <Count count={run.files} />],
    [t('pipelines.detail.fields.rowsUpserted'), <Count count={run.rowsUpserted} />],
    [t('pipelines.detail.fields.rowsQuarantined'), <Count count={run.rowsQuarantined} />],
    [t('pipelines.detail.fields.rowsDropped'), <Count count={run.rowsDropped} />],
    [t('pipelines.detail.fields.contractVersion'), run.contractVersion],
    [t('pipelines.detail.fields.cursor'), run.cursor ?? '–'],
    [t('pipelines.detail.fields.pipelineRunId'), run.pipelineRunId ?? '–'],
  ];

  const dqColumns: readonly Column<RuleResult>[] = [
    { key: 'ruleId', header: t('quality.columns.ruleId'), render: (row) => row.ruleId },
    { key: 'entity', header: t('quality.columns.entity'), render: (row) => row.entity },
    { key: 'severity', header: t('quality.columns.severity'), render: (row) => row.severity },
    { key: 'check', header: t('quality.columns.check'), render: (row) => row.check },
    { key: 'passed', header: t('quality.columns.passed'), align: 'right', render: (row) => <Count count={row.passedCount} /> },
    { key: 'failed', header: t('quality.columns.failed'), align: 'right', render: (row) => <Count count={row.failedCount} /> },
  ];

  return (
    <div className="flex flex-col gap-6">
      <SampleDataBar freshness={run.freshness} />
      <PageHeader title={t('pipelines.detail.title', { id: runId })} question={t('pipelines.detail.question')} freshness={run.freshness} />
      {run.error === null ? null : (
        <Card>
          <CardHeader title={t('pipelines.detail.error')} />
          <CardBody>
            <p className="text-sm text-foreground">{run.error}</p>
            {run.errorCode === null ? null : <p className="mt-1 text-sm text-foreground-muted">{run.errorCode}</p>}
          </CardBody>
        </Card>
      )}
      <Card>
        <CardHeader title={t('pipelines.detail.summary')} />
        <CardBody>
          <dl className="grid grid-cols-1 gap-x-6 gap-y-2 md:grid-cols-2">
            {fields.map(([label, value]) => (
              <div key={label} className="flex items-baseline justify-between gap-3 border-b border-border py-1">
                <dt className="text-sm text-foreground-muted">{label}</dt>
                <dd className="text-sm text-foreground">{value}</dd>
              </div>
            ))}
          </dl>
          {run.windowStart === null && run.windowEnd === null ? null : (
            <p className="mt-3 text-sm text-foreground-muted">
              {t('pipelines.detail.fields.window')}: <DateTime at={run.windowStart} /> – <DateTime at={run.windowEnd} />
            </p>
          )}
        </CardBody>
      </Card>
      <Card>
        <CardHeader title={t('pipelines.detail.dq')} />
        <CardBody className="p-0">
          {run.dq.length === 0 ? (
            <p className="px-4 py-6 text-sm text-foreground-muted">{t('table.empty')}</p>
          ) : (
            <Table caption={t('pipelines.detail.dq')} columns={dqColumns} rows={run.dq} rowKey={(row) => `${row.ruleId}-${row.checkedAt}`} />
          )}
        </CardBody>
      </Card>
    </div>
  );
}

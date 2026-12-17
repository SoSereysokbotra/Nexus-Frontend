import { apiGet } from '@/lib/api';
import { t } from '@/lib/messages';
import { datasetStatusMap } from '@/lib/status';
import { PageHeader } from '@/components/shared/page-header';
import { SampleDataBar } from '@/components/shared/freshness-note';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';
import { Count } from '@/components/ui/numbers';
import { ErrorState } from '@/components/ui/states';
import { Table, type Column } from '@/components/ui/table';
import type { Dataset, DatasetColumn } from '@/lib/api/types';

type Params = { name: string };

export default async function DatasetDetailPage({ params }: { readonly params: Promise<Params> }) {
  const { name } = await params;
  const decoded = decodeURIComponent(name);
  const result = await apiGet({ path: '/v1/datasets/{name}', fill: { name: decoded }, id: decoded });
  if (!result.ok) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={t('datasets.detail.title', { name: decoded })} question={t('datasets.detail.question')} />
        <ErrorState
          message={t(result.problem.messageKey, result.problem.values)}
          nextStep={result.problem.kind === 'notFound' ? t('datasets.detail.title', { name: decoded }) : t('errors.nextStepService')}
        />
      </div>
    );
  }
  const dataset: Dataset = result.data;
  const colColumns: readonly Column<DatasetColumn>[] = [
    { key: 'name', header: t('datasets.detail.colName'), render: (row) => row.name },
    { key: 'type', header: t('datasets.detail.colType'), render: (row) => row.type },
    { key: 'description', header: t('datasets.detail.colDescription'), render: (row) => row.description },
    { key: 'nullable', header: t('datasets.detail.colNullable'), render: (row) => (row.nullable ? 'yes' : 'no') },
    { key: 'unit', header: t('datasets.detail.colUnit'), render: (row) => row.unit ?? '–' },
  ];

  return (
    <div className="flex flex-col gap-6">
      <SampleDataBar freshness={dataset.freshness} />
      <PageHeader title={t('datasets.detail.title', { name: decoded })} question={t('datasets.detail.question')} freshness={dataset.freshness} />
      <Card>
        <CardHeader title={decoded} />
        <CardBody>
          <dl className="grid grid-cols-1 gap-x-6 gap-y-2 md:grid-cols-2">
            <div className="flex justify-between"><dt className="text-foreground-muted">{t('datasets.detail.fields.status')}</dt><dd><StatusBadge appearance={datasetStatusMap[dataset.status]} /></dd></div>
            <div className="flex justify-between"><dt className="text-foreground-muted">{t('datasets.detail.fields.version')}</dt><dd className="tabular-nums">{dataset.datasetVersion}</dd></div>
            <div className="flex justify-between"><dt className="text-foreground-muted">{t('datasets.detail.fields.owner')}</dt><dd>{dataset.owner}</dd></div>
            <div className="flex justify-between"><dt className="text-foreground-muted">{t('datasets.detail.fields.grain')}</dt><dd>{dataset.grain}</dd></div>
            <div className="flex justify-between"><dt className="text-foreground-muted">{t('datasets.detail.fields.refresh')}</dt><dd>{dataset.refresh}</dd></div>
            <div className="flex justify-between"><dt className="text-foreground-muted">{t('datasets.detail.fields.rows')}</dt><dd><Count count={dataset.rowCount} /></dd></div>
            <div className="flex justify-between"><dt className="text-foreground-muted">{t('datasets.detail.fields.qualifiedName')}</dt><dd className="font-mono text-xs">{dataset.qualifiedName}</dd></div>
            <div className="flex justify-between"><dt className="text-foreground-muted">{t('datasets.detail.fields.question')}</dt><dd>{dataset.question}</dd></div>
          </dl>
          {(dataset.exclusions ?? []).length === 0 ? null : (
            <div className="mt-4">
              <h3 className="text-sm font-semibold text-foreground">{t('datasets.detail.exclusions')}</h3>
              <ul className="mt-2 flex flex-col gap-1 text-sm">
                {(dataset.exclusions ?? []).map((ex, index) => (
                  <li key={index} className="text-foreground-muted">
                    {ex.label}: <Count count={ex.count} /> {ex.reason === null ? '' : `— ${ex.reason}`}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardBody>
      </Card>
      <Card>
        <CardHeader title={t('datasets.detail.columnsTitle')} />
        <CardBody className="p-0">
          <Table caption={t('datasets.detail.columnsTitle')} columns={colColumns} rows={dataset.columns} rowKey={(row) => row.name} />
        </CardBody>
      </Card>
      <Card>
        <CardBody>
          <p className="text-sm text-foreground-muted">
            {t('datasets.detail.inputs')}: {(dataset.inputs ?? []).join(', ') || '–'}
          </p>
          <p className="text-sm text-foreground-muted">
            {t('datasets.detail.keyColumns')}: {(dataset.keyColumns ?? []).join(', ') || '–'}
          </p>
          <p className="text-sm text-foreground-muted">
            {t('datasets.detail.partitioning')}: {dataset.partitioning ?? '–'}
          </p>
        </CardBody>
      </Card>
    </div>
  );
}

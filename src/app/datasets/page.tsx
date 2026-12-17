import { apiGet } from '@/lib/api';
import { t } from '@/lib/messages';
import { datasetStatusMap } from '@/lib/status';
import { PageHeader } from '@/components/shared/page-header';
import { SampleDataBar } from '@/components/shared/freshness-note';
import { Card, CardBody } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';
import { Table, type Column } from '@/components/ui/table';
import { Count } from '@/components/ui/numbers';
import { ErrorState, EmptyState } from '@/components/ui/states';
import Link from 'next/link';
import type { DatasetSummary } from '@/lib/api/types';

export default async function DatasetsPage() {
  const result = await apiGet({ path: '/v1/datasets' });
  if (!result.ok) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={t('datasets.title')} question={t('datasets.question')} />
        <ErrorState message={t(result.problem.messageKey, result.problem.values)} nextStep={t('errors.nextStepService')} />
      </div>
    );
  }
  const data = result.data;
  const columns: readonly Column<DatasetSummary>[] = [
    {
      key: 'name',
      header: t('datasets.columns.name'),
      width: 'wide',
      render: (row) => (
        <>
          <Link href={`/datasets/${encodeURIComponent(row.name)}`} className="text-foreground underline-offset-2 hover:underline">
            {row.name}
          </Link>
          {row.supersededBy == null ? null : (
            <p className="text-sm text-foreground-muted">{t('datasets.supersededBy', { name: row.supersededBy })}</p>
          )}
        </>
      ),
    },
    { key: 'status', header: t('datasets.columns.status'), render: (row) => <StatusBadge appearance={datasetStatusMap[row.status]} /> },
    { key: 'version', header: t('datasets.columns.version'), align: 'right', render: (row) => row.datasetVersion },
    { key: 'owner', header: t('datasets.columns.owner'), render: (row) => row.owner },
    { key: 'rows', header: t('datasets.columns.rows'), align: 'right', render: (row) => <Count count={row.rowCount} /> },
  ];

  return (
    <div className="flex flex-col gap-6">
      <SampleDataBar freshness={data.freshness} />
      <PageHeader title={t('datasets.title')} question={t('datasets.question')} freshness={data.freshness} />
      <Card>
        <CardBody className="p-0">
          {data.items.length === 0 ? (
            <EmptyState />
          ) : (
            <Table caption={t('datasets.title')} columns={columns} rows={data.items} rowKey={(row) => row.name} />
          )}
        </CardBody>
      </Card>
    </div>
  );
}

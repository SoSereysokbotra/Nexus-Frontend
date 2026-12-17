import { apiGet } from '@/lib/api';
import { t } from '@/lib/messages';
import { parseSort } from '@/lib/sort';
import { limits } from '@/config/limits';
import { PageHeader } from '@/components/shared/page-header';
import { SampleDataBar } from '@/components/shared/freshness-note';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Table, type Column } from '@/components/ui/table';
import { Money, Count } from '@/components/ui/numbers';
import { ErrorState, EmptyState } from '@/components/ui/states';
import { UrlPagination } from '@/components/shared/url-pagination';
import { OverdueFilters } from '@/features/overdue/filters';
import type { DelinquencyResponse, DelinquencyRow } from '@/lib/api/types';
import type { AgingBucket, PolicyType } from '@/lib/api/types';

type Search = Record<string, string | string[] | undefined>;
function one(v: string | string[] | undefined) { return Array.isArray(v) ? v[0] : v; }

export default async function OverduePage({ searchParams }: { readonly searchParams: Promise<Search> }) {
  const raw = await searchParams;
  const bucket = one(raw.bucket);
  const policyType = one(raw.policyType);
  const sort = parseSort(one(raw.sort), ['daysOverdue', 'amount'], { field: 'daysOverdue', direction: 'desc' });
  const page = Number(one(raw.page) ?? '1');
  const pageSize = Number(one(raw.pageSize) ?? String(limits.tablePageSize));

  const result = await apiGet({
    path: '/v1/delinquency',
    query: {
      bucket: bucket as AgingBucket | undefined,
      policyType: policyType as PolicyType | undefined,
      sort: `${sort.field}:${sort.direction}`,
      page: Number.isFinite(page) && page > 0 ? page : 1,
      pageSize: Number.isFinite(pageSize) && pageSize > 0 ? Math.min(pageSize, limits.tablePageSizeMax) : limits.tablePageSize,
    },
  });
  if (!result.ok) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={t('overdue.title')} question={t('overdue.question')} />
        <ErrorState message={t(result.problem.messageKey, result.problem.values)} nextStep={t('errors.nextStepService')} />
      </div>
    );
  }
  const data: DelinquencyResponse = result.data;
  const columns: readonly Column<DelinquencyRow>[] = [
    { key: 'paymentId', header: t('overdue.columns.paymentId'), align: 'right', render: (row) => row.paymentId },
    { key: 'customer', header: t('overdue.columns.customer'), align: 'right', render: (row) => row.customerId },
    { key: 'policy', header: t('overdue.columns.policy'), align: 'right', render: (row) => row.policyId },
    { key: 'policyType', header: t('overdue.columns.policyType'), render: (row) => row.policyType ?? '–' },
    { key: 'amount', header: t('overdue.columns.amount'), align: 'right', render: (row) => <Money amount={row.amount.amount} currency={row.amount.currency} /> },
    { key: 'days', header: t('overdue.columns.days'), align: 'right', render: (row) => row.daysOverdue },
    { key: 'bucket', header: t('overdue.columns.bucket'), render: (row) => row.agingBucket },
  ];

  return (
    <div className="flex flex-col gap-6">
      <SampleDataBar freshness={data.freshness} />
      <PageHeader title={t('overdue.title')} question={t('overdue.question')} freshness={data.freshness} />
      <Card>
        <CardBody>
          <OverdueFilters />
        </CardBody>
      </Card>
      <Card>
        <CardHeader title={t('overdue.totals')} />
        <CardBody className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <div><p className="text-sm text-foreground-muted">{t('overdue.paymentCount')}</p><p className="text-2xl font-semibold"><Count count={data.totals.paymentCount} /></p></div>
          <div><p className="text-sm text-foreground-muted">{t('overdue.amount')}</p><p className="text-2xl font-semibold"><Money amount={data.totals.amount.amount} currency={data.totals.amount.currency} compact /></p></div>
          <div><p className="text-sm text-foreground-muted">{t('overdue.asOf')}</p><p className="text-2xl font-semibold">{data.totals.asOfDate}</p></div>
        </CardBody>
      </Card>
      <Card>
        <CardHeader title={t('overdue.buckets')} />
        <CardBody>
          <ul className="flex flex-col gap-2">
            {data.totals.buckets.map((b) => (
              <li key={b.bucket} className="flex items-center justify-between text-sm">
                <span className="text-foreground">{b.bucket}</span>
                <span className="flex gap-4">
                  <span className="tabular-nums text-foreground-muted"><Count count={b.paymentCount} /></span>
                  <span className="tabular-nums text-foreground"><Money amount={b.amount.amount} currency={b.amount.currency} /></span>
                </span>
              </li>
            ))}
          </ul>
        </CardBody>
      </Card>
      <Card>
        <CardBody className="p-0">
          {data.items.length === 0 ? <EmptyState /> : (
            <>
              <Table caption={t('overdue.title')} columns={columns} rows={data.items} rowKey={(row) => String(row.paymentId)} />
              <UrlPagination page={data.page} basePath="/overdue" />
            </>
          )}
        </CardBody>
      </Card>
    </div>
  );
}

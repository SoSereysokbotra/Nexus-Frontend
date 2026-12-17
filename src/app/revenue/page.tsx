import { apiGet } from '@/lib/api';
import type { PolicyType } from '@/lib/api/types';
import { t } from '@/lib/messages';
import { PageHeader } from '@/components/shared/page-header';
import { SampleDataBar } from '@/components/shared/freshness-note';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Table, type Column } from '@/components/ui/table';
import { Money, Count } from '@/components/ui/numbers';
import { ErrorState, EmptyState } from '@/components/ui/states';
import { RevenueFilters } from '@/features/revenue/filters';
import type { RevenueResponse, RevenueMonth } from '@/lib/api/types';

type Search = Record<string, string | string[] | undefined>;
function one(v: string | string[] | undefined) { return Array.isArray(v) ? v[0] : v; }

export default async function RevenuePage({ searchParams }: { readonly searchParams: Promise<Search> }) {
  const raw = await searchParams;
  const policyType = one(raw.policyType);
  const from = one(raw.from);
  const to = one(raw.to);

  const result = await apiGet({
    path: '/v1/revenue/monthly',
    query: { policyType: policyType as PolicyType | undefined, from, to },
  });
  if (!result.ok) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={t('revenue.title')} question={t('revenue.question')} />
        <ErrorState message={t(result.problem.messageKey, result.problem.values)} nextStep={t('errors.nextStepService')} />
      </div>
    );
  }
  const data: RevenueResponse = result.data;
  const columns: readonly Column<RevenueMonth>[] = [
    { key: 'month', header: t('revenue.columns.month'), render: (row) => row.revenueMonth },
    { key: 'type', header: t('revenue.columns.policyType'), render: (row) => row.policyType },
    { key: 'count', header: t('revenue.payments'), align: 'right', render: (row) => <Count count={row.completedPaymentCount} /> },
    { key: 'gross', header: t('revenue.gross'), align: 'right', render: (row) => <Money amount={row.grossRevenue.amount} currency={row.grossRevenue.currency} /> },
    { key: 'refunds', header: t('revenue.refunds'), align: 'right', render: (row) => <Money amount={row.refunds.amount} currency={row.refunds.currency} /> },
    { key: 'net', header: t('revenue.net'), align: 'right', render: (row) => <Money amount={row.netRevenue.amount} currency={row.netRevenue.currency} /> },
  ];

  return (
    <div className="flex flex-col gap-6">
      <SampleDataBar freshness={data.freshness} />
      <PageHeader title={t('revenue.title')} question={t('revenue.question')} freshness={data.freshness} />
      <Card>
        <CardBody>
          <RevenueFilters />
        </CardBody>
      </Card>
      <Card>
        <CardHeader title={t('revenue.totals')} />
        <CardBody className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <div><p className="text-sm text-foreground-muted">{t('revenue.months')}</p><p className="text-2xl font-semibold"><Count count={data.totals.monthCount} /></p></div>
          <div><p className="text-sm text-foreground-muted">{t('revenue.payments')}</p><p className="text-2xl font-semibold"><Count count={data.totals.completedPaymentCount} /></p></div>
          <div><p className="text-sm text-foreground-muted">{t('revenue.gross')}</p><p className="text-2xl font-semibold"><Money amount={data.totals.grossRevenue.amount} currency={data.totals.grossRevenue.currency} compact /></p></div>
          <div><p className="text-sm text-foreground-muted">{t('revenue.net')}</p><p className="text-2xl font-semibold"><Money amount={data.totals.netRevenue.amount} currency={data.totals.netRevenue.currency} compact /></p></div>
        </CardBody>
      </Card>
      {data.exclusions.length > 0 ? (
        <Card variant="muted">
          <CardBody>
            <h3 className="text-sm font-semibold text-foreground">{t('revenue.exclusions')}</h3>
            <ul className="mt-2 flex flex-col gap-1 text-sm text-foreground-muted">
              {data.exclusions.map((ex, i) => (
                <li key={i}>{ex.label}: {ex.count} {ex.reason === null ? '' : `— ${ex.reason}`}</li>
              ))}
            </ul>
          </CardBody>
        </Card>
      ) : null}
      <Card>
        <CardBody className="p-0">
          {data.items.length === 0 ? <EmptyState /> : <Table caption={t('revenue.title')} columns={columns} rows={data.items} rowKey={(row) => `${row.revenueMonth}-${row.policyType}`} />}
        </CardBody>
      </Card>
    </div>
  );
}

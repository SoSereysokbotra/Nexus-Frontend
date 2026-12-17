import { apiGet } from '@/lib/api';
import { t } from '@/lib/messages';
import { PageHeader } from '@/components/shared/page-header';
import { SampleDataBar } from '@/components/shared/freshness-note';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Table, type Column } from '@/components/ui/table';
import { Money, Count, Ratio, Days } from '@/components/ui/numbers';
import { ErrorState, EmptyState } from '@/components/ui/states';
import { ClaimsFilters } from '@/features/claims/filters';
import type { ClaimsResponse, ClaimsByType } from '@/lib/api/types';
import type { PolicyType } from '@/lib/api/types';

type Search = Record<string, string | string[] | undefined>;
function one(v: string | string[] | undefined) { return Array.isArray(v) ? v[0] : v; }

export default async function ClaimsPage({ searchParams }: { readonly searchParams: Promise<Search> }) {
  const raw = await searchParams;
  const policyType = one(raw.policyType);
  const month = one(raw.month);

  const result = await apiGet({
    path: '/v1/claims/analytics',
    query: { policyType: policyType as PolicyType | undefined, month },
  });
  if (!result.ok) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={t('claims.title')} question={t('claims.question')} />
        <ErrorState message={t(result.problem.messageKey, result.problem.values)} nextStep={t('errors.nextStepService')} />
      </div>
    );
  }
  const data: ClaimsResponse = result.data;
  const totals = data.totals;
  const byTypeColumns: readonly Column<ClaimsByType>[] = [
    { key: 'policyType', header: t('claims.byType'), render: (row) => row.policyType },
    { key: 'claimCount', header: t('claims.claimCount'), align: 'right', render: (row) => <Count count={row.claimCount} /> },
    { key: 'claimed', header: t('claims.claimed'), align: 'right', render: (row) => <Money amount={row.totalClaimed.amount} currency={row.totalClaimed.currency} compact /> },
    { key: 'approved', header: t('claims.approved'), align: 'right', render: (row) => <Money amount={row.totalApproved.amount} currency={row.totalApproved.currency} compact /> },
    { key: 'rate', header: t('claims.approvalRate'), align: 'right', render: (row) => <Ratio ratio={row.approvalRate} /> },
    { key: 'avg', header: t('claims.avgDays'), align: 'right', render: (row) => <Days days={row.avgProcessingDays} /> },
    { key: 'p50', header: t('claims.p50'), align: 'right', render: (row) => <Days days={row.p50ProcessingDays} /> },
    { key: 'p90', header: t('claims.p90'), align: 'right', render: (row) => <Days days={row.p90ProcessingDays} /> },
    { key: 'open', header: t('claims.open'), align: 'right', render: (row) => <Count count={row.openClaims} /> },
  ];

  return (
    <div className="flex flex-col gap-6">
      <SampleDataBar freshness={data.freshness} />
      <PageHeader title={t('claims.title')} question={t('claims.question')} freshness={data.freshness} />
      <Card>
        <CardBody>
          <ClaimsFilters />
        </CardBody>
      </Card>
      <Card>
        <CardHeader title={t('claims.totals')} />
        <CardBody className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <div><p className="text-sm text-foreground-muted">{t('claims.claimCount')}</p><p className="text-2xl font-semibold"><Count count={totals.claimCount} /></p></div>
          <div><p className="text-sm text-foreground-muted">{t('claims.claimed')}</p><p className="text-2xl font-semibold"><Money amount={totals.totalClaimed.amount} currency={totals.totalClaimed.currency} compact /></p></div>
          <div><p className="text-sm text-foreground-muted">{t('claims.approved')}</p><p className="text-2xl font-semibold"><Money amount={totals.totalApproved.amount} currency={totals.totalApproved.currency} compact /></p></div>
          <div><p className="text-sm text-foreground-muted">{t('claims.open')}</p><p className="text-2xl font-semibold"><Count count={totals.openClaims} /></p></div>
          <div><p className="text-sm text-foreground-muted">{t('claims.approvalRate')}</p><p className="text-2xl font-semibold"><Ratio ratio={totals.approvalRate} /></p></div>
          <div><p className="text-sm text-foreground-muted">{t('claims.avgDays')}</p><p className="text-2xl font-semibold"><Days days={totals.avgProcessingDays} /></p></div>
          <div><p className="text-sm text-foreground-muted">{t('claims.p50')}</p><p className="text-2xl font-semibold"><Days days={totals.p50ProcessingDays} /></p></div>
          <div><p className="text-sm text-foreground-muted">{t('claims.p90')}</p><p className="text-2xl font-semibold"><Days days={totals.p90ProcessingDays} /></p></div>
        </CardBody>
      </Card>
      <Card>
        <CardHeader title={t('claims.byType')} />
        <CardBody className="p-0">
          {totals.byType.length === 0 ? <EmptyState /> : <Table caption={t('claims.byType')} columns={byTypeColumns} rows={totals.byType} rowKey={(row) => row.policyType} />}
        </CardBody>
      </Card>
      {data.exclusions.length > 0 ? (
        <Card variant="muted">
          <CardBody>
            <h3 className="text-sm font-semibold text-foreground">{t('claims.exclusions')}</h3>
            <ul className="mt-2 flex flex-col gap-1 text-sm text-foreground-muted">
              {data.exclusions.map((ex, i) => (
                <li key={i}>{ex.label}: {ex.count} {ex.reason === null ? '' : `— ${ex.reason}`}</li>
              ))}
            </ul>
          </CardBody>
        </Card>
      ) : null}
    </div>
  );
}

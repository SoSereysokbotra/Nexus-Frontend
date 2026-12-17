import { apiGet } from '@/lib/api';
import { t } from '@/lib/messages';
import { severityMap } from '@/lib/status';
import { PageHeader } from '@/components/shared/page-header';
import { SampleDataBar } from '@/components/shared/freshness-note';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';
import { Table, type Column } from '@/components/ui/table';
import { Count, Ratio } from '@/components/ui/numbers';
import { ErrorState, EmptyState } from '@/components/ui/states';
import type { QualityReport, RuleResult } from '@/lib/api/types';

export default async function QualityPage() {
  const result = await apiGet({ path: '/v1/platform/quality' });
  if (!result.ok) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={t('quality.title')} question={t('quality.question')} />
        <ErrorState message={t(result.problem.messageKey, result.problem.values)} nextStep={t('errors.nextStepService')} />
      </div>
    );
  }
  const data: QualityReport = result.data;
  const columns: readonly Column<RuleResult>[] = [
    { key: 'ruleId', header: t('quality.columns.ruleId'), render: (row) => row.ruleId },
    { key: 'entity', header: t('quality.columns.entity'), render: (row) => row.entity },
    { key: 'source', header: t('quality.columns.source'), render: (row) => row.sourceSystem },
    { key: 'severity', header: t('quality.columns.severity'), render: (row) => <StatusBadge appearance={severityMap[row.severity]} label={row.severity} /> },
    { key: 'check', header: t('quality.columns.check'), render: (row) => row.check },
    { key: 'passed', header: t('quality.columns.passed'), align: 'right', render: (row) => <Count count={row.passedCount} /> },
    { key: 'failed', header: t('quality.columns.failed'), align: 'right', render: (row) => <Count count={row.failedCount} /> },
    { key: 'rate', header: t('quality.columns.rate'), align: 'right', render: (row) => <Ratio ratio={row.failureRate} /> },
  ];

  return (
    <div className="flex flex-col gap-6">
      <SampleDataBar freshness={data.freshness} />
      <PageHeader title={t('quality.title')} question={t('quality.question')} freshness={data.freshness} />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardHeader title={t('quality.quarantine')} />
          <CardBody className="flex flex-col gap-2">
            <p className="text-2xl font-semibold text-foreground">
              <Count count={data.quarantine.open} />
            </p>
            <p className="text-sm text-foreground-muted">{t('quality.open')}</p>
            <dl className="grid grid-cols-2 gap-2 text-sm">
              {Object.entries(data.quarantine.byStatus).map(([key, value]) => (
                <div key={key} className="flex justify-between">
                  <dt className="text-foreground-muted">{key}</dt>
                  <dd className="text-foreground tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          </CardBody>
        </Card>
        <Card>
          <CardHeader title={t('quality.gate')} />
          <CardBody>
            <p className="text-sm text-foreground-muted">
              {t('quality.threshold')}: <span className="tabular-nums">{(data.gate.threshold * 100).toFixed(1)}%</span>
            </p>
            <ul className="mt-3 flex flex-col gap-1">
              {data.gate.entities.map((entity) => (
                <li key={entity.entity} className="flex items-center justify-between text-sm">
                  <span className="text-foreground">{entity.entity}</span>
                  <span className="flex items-center gap-2">
                    <span className="tabular-nums text-foreground-muted">
                      {entity.errorRate === null ? '–' : `${(entity.errorRate * 100).toFixed(2)}%`}
                    </span>
                    {entity.blocked ? <StatusBadge appearance={{ shape: 'problem', icon: 'failed', labelKey: 'status.blocked' }} /> : null}
                  </span>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      </div>
      <Card>
        <CardHeader title={t('quality.title')} />
        <CardBody className="p-0">
          {data.rules.length === 0 ? (
            <EmptyState />
          ) : (
            <Table caption={t('quality.title')} columns={columns} rows={data.rules} rowKey={(row) => `${row.ruleId}-${row.checkedAt}`} />
          )}
        </CardBody>
      </Card>
    </div>
  );
}

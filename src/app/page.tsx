import { apiGet } from '@/lib/api';
import { formatDateTime } from '@/lib/format';
import { t } from '@/lib/messages';
import { goldPublishStatusMap } from '@/lib/status';
import { SampleDataBar } from '@/components/shared/freshness-note';
import { PageHeader, Section } from '@/components/shared/page-header';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';
import { Count } from '@/components/ui/numbers';
import { ErrorState } from '@/components/ui/states';

/**
 * `/` — Overview (standards UI-49, UI-31).
 *
 * One question: is everything healthy and fresh? The answer is the first thing under the title:
 * the Gold publish, then the runs, the datasets, the streams and the quarantine. Every number
 * comes from one answer from the Data API, so the page never adds anything up (UI-30).
 */
export default async function OverviewPage() {
  const result = await apiGet({ path: '/v1/platform/summary' });

  if (!result.ok) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={t('overview.title')} question={t('overview.question')} />
        <ErrorState
          message={t(result.problem.messageKey, result.problem.values)}
          nextStep={t('errors.nextStepService')}
        />
      </div>
    );
  }

  const summary = result.data;
  const gold = summary.lastGoldPublish;

  return (
    <div className="flex flex-col gap-6">
      <SampleDataBar freshness={summary.freshness} />
      <PageHeader
        title={t('overview.title')}
        question={t('overview.question')}
        freshness={summary.freshness}
      />

      <Section title={t('overview.goldTitle')}>
        <Card>
          <CardBody className="flex flex-wrap items-center gap-6">
            <StatusBadge appearance={goldPublishStatusMap[gold.status]} />
            <p className="text-sm text-foreground">
              {t('overview.goldDatasets')}: <Count count={gold.datasetCount} />
            </p>
            <p className="text-sm text-foreground-muted">
              {gold.publishedAt === null ? t('freshness.neverPublished') : formatDateTime(gold.publishedAt)}
            </p>
          </CardBody>
        </Card>
      </Section>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardHeader title={t('overview.runsTitle')} />
          <CardBody className="grid grid-cols-2 gap-4">
            <Figure label={t('overview.runsTotal')} value={<Count count={summary.runsLast24h.total} />} />
            <Figure label={t('overview.runsCommitted')} value={<Count count={summary.runsLast24h.committed} />} />
            <Figure label={t('overview.runsFailed')} value={<Count count={summary.runsLast24h.failed} />} />
            <Figure label={t('overview.runsRunning')} value={<Count count={summary.runsLast24h.running} />} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title={t('overview.datasetsTitle')} />
          <CardBody className="grid grid-cols-3 gap-4">
            <Figure label={t('overview.datasetsFresh')} value={<Count count={summary.datasets.fresh} />} />
            <Figure label={t('overview.datasetsStale')} value={<Count count={summary.datasets.stale} />} />
            <Figure label={t('overview.datasetsNever')} value={<Count count={summary.datasets.neverPublished} />} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title={t('overview.streamsTitle')} />
          <CardBody className="grid grid-cols-3 gap-4">
            <Figure label={t('overview.streamsHealthy')} value={<Count count={summary.streams.healthy} />} />
            <Figure label={t('overview.streamsDegraded')} value={<Count count={summary.streams.degraded} />} />
            <Figure label={t('overview.streamsDown')} value={<Count count={summary.streams.down} />} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title={t('overview.quarantineTitle')} />
          <CardBody className="flex flex-col gap-2">
            <Figure label={t('overview.quarantineOpen')} value={<Count count={summary.openQuarantine.total} />} />
            {summary.runsLast24h.lastFailure === null ? null : (
              <p className="text-sm text-foreground-muted">
                {t('overview.lastFailure')}: {formatDateTime(summary.runsLast24h.lastFailure.startedAt)} ·{' '}
                {summary.runsLast24h.lastFailure.errorCode ?? ''}
              </p>
            )}
          </CardBody>
        </Card>
      </div>

      <Card variant="muted">
        <CardBody>
          <p className="text-sm text-foreground">{t('overview.detailNote')}</p>
        </CardBody>
      </Card>
    </div>
  );
}

function Figure({ label, value }: { readonly label: string; readonly value: React.ReactNode }) {
  return (
    <div>
      <p className="text-sm text-foreground-muted">{label}</p>
      <p className="text-2xl font-semibold text-foreground">{value}</p>
    </div>
  );
}

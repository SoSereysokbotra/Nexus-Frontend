import { apiGet } from '@/lib/api';
import { t } from '@/lib/messages';
import { streamStatusMap } from '@/lib/status';
import { PageHeader } from '@/components/shared/page-header';
import { SampleDataBar } from '@/components/shared/freshness-note';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';
import { Count } from '@/components/ui/numbers';
import { ErrorState, EmptyState } from '@/components/ui/states';
import type { StreamList, StreamHealth } from '@/lib/api/types';

export default async function StreamingPage() {
  const result = await apiGet({ path: '/v1/platform/streams' });
  if (!result.ok) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={t('streaming.title')} question={t('streaming.question')} />
        <ErrorState message={t(result.problem.messageKey, result.problem.values)} nextStep={t('errors.nextStepService')} />
      </div>
    );
  }
  const data: StreamList = result.data;
  return (
    <div className="flex flex-col gap-6">
      <SampleDataBar freshness={data.freshness} />
      <PageHeader title={t('streaming.title')} question={t('streaming.question')} freshness={data.freshness} />
      {data.items.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="flex flex-col gap-4">
          {data.items.map((stream: StreamHealth) => (
            <Card key={stream.name}>
              <CardHeader
                title={stream.name}
                action={<StatusBadge appearance={streamStatusMap[stream.status]} />}
              />
              <CardBody className="flex flex-col gap-2">
                <p className="text-sm text-foreground-muted">
                  Last progress: {stream.lastProgressAt ?? '–'} · Consumer lag:{' '}
                  <Count count={stream.consumerLagEvents} />
                </p>
                <ul className="flex flex-col gap-1">
                  {stream.checks.map((check, index) => (
                    <li key={index} className="flex items-center justify-between text-sm">
                      <span className="text-foreground">{check.name}</span>
                      <span className="flex items-center gap-2">
                        {check.detail === null ? null : (
                          <span className="text-foreground-muted">{check.detail}</span>
                        )}
                        <StatusBadge appearance={streamStatusMap[check.status]} />
                      </span>
                    </li>
                  ))}
                </ul>
              </CardBody>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

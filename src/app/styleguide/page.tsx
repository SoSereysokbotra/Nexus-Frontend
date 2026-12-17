import { notFound } from 'next/navigation';

import { env } from '@/config/env';
import { t } from '@/lib/messages';
import { PageHeader, Section } from '@/components/shared/page-header';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';
import { Icon } from '@/components/ui/icon';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/states';
import { LineChart } from '@/components/charts/line-chart';
import { BarChart } from '@/components/charts/bar-chart';
import { SmallMultiples } from '@/components/charts/small-multiples';
import { Sparkline } from '@/components/charts/sparkline';
import { ChartTable } from '@/components/charts/chart-table';
import type { ChartSeries } from '@/lib/chart';
import {
  ButtonsDemo,
  FormDemo,
  DialogDemo,
  TabsDemo,
  TooltipDemo,
  SortableTableDemo,
  NumbersDemo,
} from './demos';

export default function StyleguidePage() {
  if (!env.isDev) notFound();

  const series: ChartSeries[] = [
    {
      name: 'Net revenue',
      style: 'solid',
      points: [
        { label: 'Jan', value: 100, display: '$100' },
        { label: 'Feb', value: 120, display: '$120' },
        { label: 'Mar', value: null, display: '–' },
        { label: 'Apr', value: 150, display: '$150' },
      ],
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('styleguide.title')} question={t('styleguide.question')} />

      <Section title="Buttons">
        <ButtonsDemo />
      </Section>

      <Section title="Forms">
        <FormDemo />
      </Section>

      <Section title="Dialogs and tabs">
        <DialogDemo />
        <TabsDemo />
      </Section>

      <Section title="Tooltip">
        <TooltipDemo />
      </Section>

      <Section title="Numbers">
        <NumbersDemo />
      </Section>

      <Section title="Tables">
        <SortableTableDemo />
      </Section>

      <Section title="Status badges">
        <div className="flex flex-wrap gap-3">
          <StatusBadge appearance={{ shape: 'problem', icon: 'failed', labelKey: 'status.failed' }} />
          <StatusBadge appearance={{ shape: 'attention', icon: 'warning', labelKey: 'status.stale' }} />
          <StatusBadge appearance={{ shape: 'progress', icon: 'running', labelKey: 'status.running' }} />
          <StatusBadge appearance={{ shape: 'healthy', icon: 'passed', labelKey: 'status.passed' }} />
          <StatusBadge appearance={{ shape: 'unknown', icon: 'unknown', labelKey: 'status.never' }} />
        </div>
      </Section>

      <Section title="Icons">
        <div className="flex flex-wrap gap-2 text-foreground">
          {(['passed', 'failed', 'running', 'warning', 'info', 'menu', 'close'] as const).map((name) => (
            <Icon key={name} name={name} />
          ))}
        </div>
      </Section>

      <Section title="States">
        <div className="flex flex-col gap-3">
          <Skeleton className="h-8 w-40" />
          <EmptyState title="No runs" body="Nothing ran in this window." />
          <ErrorState message="The data service can't answer right now." />
        </div>
      </Section>

      <Section title="Charts">
        <Card>
          <CardHeader title="Line" />
          <CardBody>
            <LineChart series={series} title="Net revenue by month" />
            <ChartTable series={series} />
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Bar" />
          <CardBody>
            <BarChart series={series} title="Net revenue by month" />
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Small multiples" />
          <CardBody>
            <SmallMultiples series={series} title="By policy type" />
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Sparkline" />
          <CardBody>
            <Sparkline series={series[0]!} title="Net revenue" />
          </CardBody>
        </Card>
      </Section>
    </div>
  );
}

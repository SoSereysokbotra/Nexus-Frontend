import type { ReactNode } from 'react';
import { apiGet } from '@/lib/api';
import { t } from '@/lib/messages';
import { PageHeader } from '@/components/shared/page-header';
import { SampleDataBar } from '@/components/shared/freshness-note';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Money } from '@/components/ui/numbers';
import { ErrorState } from '@/components/ui/states';
import { DateTime } from '@/components/ui/numbers';
import type { Customer360 } from '@/lib/api/types';

type Params = { id: string };

export default async function CustomerPage({ params }: { readonly params: Promise<Params> }) {
  const { id } = await params;
  const result = await apiGet({ path: '/v1/customers/{id}/360', fill: { id }, id });
  if (!result.ok) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={t('customers.title', { id })} question={t('customers.question')} />
        <ErrorState
          message={t(result.problem.messageKey, result.problem.values)}
          nextStep={result.problem.kind === 'notFound' ? t('customers.title', { id }) : t('errors.nextStepService')}
        />
      </div>
    );
  }
  const c: Customer360 = result.data;
  const fields: Array<[string, ReactNode]> = [
    [t('customers.fields.name'), c.fullName],
    [t('customers.fields.email'), c.emailMasked ?? '–'],
    [t('customers.fields.country'), c.countryCode],
    [t('customers.fields.region'), c.region ?? '–'],
    [t('customers.fields.activePolicies'), c.activePolicyCount],
    [t('customers.fields.annualPremium'), <Money amount={c.totalAnnualPremium.amount} currency={c.totalAnnualPremium.currency} />],
    [t('customers.fields.lifetimePaid'), <Money amount={c.lifetimePaid.amount} currency={c.lifetimePaid.currency} />],
    [t('customers.fields.outstanding'), <Money amount={c.outstandingAmount.amount} currency={c.outstandingAmount.currency} />],
    [t('customers.fields.overdue'), <Money amount={c.overdueAmount.amount} currency={c.overdueAmount.currency} />],
    [t('customers.fields.claims'), c.claimCount],
    [t('customers.fields.totalClaimed'), <Money amount={c.totalClaimed.amount} currency={c.totalClaimed.currency} />],
    [t('customers.fields.active'), c.isActiveCustomer ? 'Yes' : 'No'],
    [t('customers.fields.lastPayment'), <DateTime at={c.lastPaymentAt} />],
  ];

  return (
    <div className="flex flex-col gap-6">
      <SampleDataBar freshness={c.freshness} />
      <PageHeader title={t('customers.title', { id })} question={t('customers.question')} freshness={c.freshness} />
      <Card>
        <CardHeader title={`${c.fullName} (${c.customerId})`} />
        <CardBody>
          <dl className="grid grid-cols-1 gap-x-6 gap-y-2 md:grid-cols-2">
            {fields.map(([label, value], index) => (
              <div key={index} className="flex items-baseline justify-between gap-3 border-b border-border py-1">
                <dt className="text-sm text-foreground-muted">{label}</dt>
                <dd className="text-sm text-foreground">{value}</dd>
              </div>
            ))}
          </dl>
        </CardBody>
      </Card>
    </div>
  );
}

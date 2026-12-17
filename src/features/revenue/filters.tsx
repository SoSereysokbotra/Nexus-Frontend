'use client';

import { useRouter, useSearchParams } from 'next/navigation';

import { t } from '@/lib/messages';
import { withSearch } from '@/config/routes';
import { POLICY_TYPES } from '@/lib/api/enums';
import { Select } from '@/components/ui/form';
import { Input } from '@/components/ui/form';

export function RevenueFilters() {
  const router = useRouter();
  const params = useSearchParams();

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value === '') next.delete(key);
    else next.set(key, value);
    router.push(withSearch('/revenue', Object.fromEntries(next.entries())));
  };

  const policyType = params.get('policyType') ?? '';
  const from = params.get('from') ?? '';
  const to = params.get('to') ?? '';

  return (
    <div className="flex flex-wrap items-end gap-3">
      <Select
        label={t('revenue.filters.policyType')}
        value={policyType}
        options={POLICY_TYPES.map((value) => ({ value, label: value }))}
        onChange={(value) => setParam('policyType', value)}
        emptyLabel={t('revenue.filters.allTypes')}
        className="min-w-40"
      />
      <Input label={t('revenue.filters.from')} value={from} onChange={(value) => setParam('from', value)} type="date" className="min-w-40" />
      <Input label={t('revenue.filters.to')} value={to} onChange={(value) => setParam('to', value)} type="date" className="min-w-40" />
    </div>
  );
}

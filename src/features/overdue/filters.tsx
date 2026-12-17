'use client';

import { useRouter, useSearchParams } from 'next/navigation';

import { t } from '@/lib/messages';
import { withSearch } from '@/config/routes';
import { AGING_BUCKETS } from '@/lib/api/enums';
import { POLICY_TYPES } from '@/lib/api/enums';
import { Select } from '@/components/ui/form';

export function OverdueFilters() {
  const router = useRouter();
  const params = useSearchParams();
  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value === '') next.delete(key);
    else next.set(key, value);
    next.delete('page');
    router.push(withSearch('/overdue', Object.fromEntries(next.entries())));
  };
  const bucket = params.get('bucket') ?? '';
  const policyType = params.get('policyType') ?? '';
  const sort = params.get('sort') ?? 'daysOverdue:desc';
  return (
    <div className="flex flex-wrap items-end gap-3">
      <Select
        label={t('overdue.filters.bucket')}
        value={bucket}
        options={AGING_BUCKETS.map((value) => ({ value, label: value }))}
        onChange={(value) => setParam('bucket', value)}
        emptyLabel={t('overdue.filters.allBuckets')}
        className="min-w-40"
      />
      <Select
        label={t('overdue.filters.policyType')}
        value={policyType}
        options={POLICY_TYPES.map((value) => ({ value, label: value }))}
        onChange={(value) => setParam('policyType', value)}
        emptyLabel={t('overdue.filters.allTypes')}
        className="min-w-40"
      />
      <Select
        label={t('overdue.filters.sort')}
        value={sort}
        options={[
          { value: 'daysOverdue:desc', label: 'daysOverdue:desc' },
          { value: 'daysOverdue:asc', label: 'daysOverdue:asc' },
          { value: 'amount:desc', label: 'amount:desc' },
          { value: 'amount:asc', label: 'amount:asc' },
        ]}
        onChange={(value) => setParam('sort', value)}
        emptyLabel=""
        className="min-w-44"
      />
    </div>
  );
}

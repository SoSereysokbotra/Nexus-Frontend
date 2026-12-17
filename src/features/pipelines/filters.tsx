'use client';

import { useRouter, useSearchParams } from 'next/navigation';

import { t } from '@/lib/messages';
import { withSearch } from '@/config/routes';
import { RUN_KINDS, RUN_STATUSES } from '@/lib/api/enums';
import { Select } from '@/components/ui/form';
import { Button } from '@/components/ui/button';

const SOURCE_SYSTEMS = ['crm', 'policy', 'payment', 'claims', 'external'] as const;
const ENTITIES = ['customers', 'policies', 'payments', 'claims'] as const;
const SORTS = ['startedAt:desc', 'startedAt:asc', 'finishedAt:desc', 'status:asc'] as const;

export function PipelinesFilters() {
  const router = useRouter();
  const params = useSearchParams();

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value === '') next.delete(key);
    else next.set(key, value);
    next.delete('page');
    router.push(withSearch('/pipelines', Object.fromEntries(next.entries())));
  };

  const kind = params.get('kind') ?? '';
  const status = params.get('status') ?? '';
  const sourceSystem = params.get('sourceSystem') ?? '';
  const entity = params.get('entity') ?? '';
  const sort = params.get('sort') ?? 'startedAt:desc';

  return (
    <div className="flex flex-wrap items-end gap-3">
      <Select
        label={t('pipelines.filters.kind')}
        value={kind}
        options={RUN_KINDS.map((value) => ({ value, label: value }))}
        onChange={(value) => setParam('kind', value)}
        emptyLabel={t('pipelines.filters.allKinds')}
        className="min-w-40"
      />
      <Select
        label={t('pipelines.filters.status')}
        value={status}
        options={RUN_STATUSES.map((value) => ({ value, label: value }))}
        onChange={(value) => setParam('status', value)}
        emptyLabel={t('pipelines.filters.allStatuses')}
        className="min-w-40"
      />
      <Select
        label={t('pipelines.filters.source')}
        value={sourceSystem}
        options={SOURCE_SYSTEMS.map((value) => ({ value, label: value }))}
        onChange={(value) => setParam('sourceSystem', value)}
        emptyLabel={t('pipelines.filters.allSources')}
        className="min-w-40"
      />
      <Select
        label={t('pipelines.filters.entity')}
        value={entity}
        options={ENTITIES.map((value) => ({ value, label: value }))}
        onChange={(value) => setParam('entity', value)}
        emptyLabel={t('pipelines.filters.allEntities')}
        className="min-w-40"
      />
      <Select
        label={t('pipelines.filters.sort')}
        value={sort}
        options={SORTS.map((value) => ({ value, label: value }))}
        onChange={(value) => setParam('sort', value)}
        emptyLabel=""
        className="min-w-44"
      />
      <Button variant="text" size="sm" onClick={() => router.push('/pipelines')}>
        {t('pipelines.filters.clear')}
      </Button>
    </div>
  );
}

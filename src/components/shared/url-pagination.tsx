'use client';

import { useRouter, useSearchParams } from 'next/navigation';

import { t } from '@/lib/messages';
import { withSearch } from '@/config/routes';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import type { PageMeta } from '@/lib/api/types';

export function UrlPagination({ page, basePath }: { readonly page: PageMeta; readonly basePath: string }) {
  const router = useRouter();
  const params = useSearchParams();

  const go = (target: number) => {
    const next = new URLSearchParams(params.toString());
    next.set('page', String(target));
    router.push(withSearch(basePath, Object.fromEntries(next.entries())));
  };

  const from = page.totalItems === 0 ? 0 : (page.page - 1) * page.pageSize + 1;
  const to = Math.min(page.page * page.pageSize, page.totalItems);
  const canBack = page.page > 1;
  const canForward = page.page < page.totalPages;

  return (
    <nav aria-label={t('pagination.label')} className="flex flex-wrap items-center justify-between gap-3 px-3 py-2">
      <p className="text-sm text-foreground-muted">
        {page.totalItems === 0
          ? t('table.total', { count: 0 })
          : t('pagination.range', { from, to, total: page.totalItems })}
      </p>
      <div className="flex items-center gap-2">
        <Button variant="quiet" size="sm" disabled={!canBack} onClick={() => go(page.page - 1)}>
          <Icon name="chevron-left" size="sm" />
          {t('pagination.previous')}
        </Button>
        <p className="text-sm text-foreground">
          {t('pagination.pageOf', { page: page.page, totalPages: Math.max(page.totalPages, 1) })}
        </p>
        <Button variant="quiet" size="sm" disabled={!canForward} onClick={() => go(page.page + 1)}>
          {t('pagination.next')}
          <Icon name="chevron-right" size="sm" />
        </Button>
      </div>
    </nav>
  );
}

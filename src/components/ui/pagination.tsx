import { cn } from '@/lib/cn';
import { t } from '@/lib/messages';
import type { PageMeta } from '@/lib/api/types';
import { Button } from './button';
import { Icon } from './icon';

/**
 * Paging by the API (standards UI-46, UI-47).
 *
 * It says how many rows there are, where the reader is, and nothing else. The page number lives
 * in the URL, so a link opens the same page.
 */
export type PaginationProps = {
  readonly page: PageMeta;
  readonly onPageChange?: (page: number) => void;
  readonly className?: string;
};

export function Pagination({ page, onPageChange, className }: PaginationProps) {
  const from = page.totalItems === 0 ? 0 : (page.page - 1) * page.pageSize + 1;
  const to = Math.min(page.page * page.pageSize, page.totalItems);
  const canGoBack = page.page > 1 && onPageChange !== undefined;
  const canGoForward = page.page < page.totalPages && onPageChange !== undefined;

  return (
    <nav
      aria-label={t('pagination.label')}
      className={cn('flex flex-wrap items-center justify-between gap-3 px-3 py-2', className)}
    >
      <p className="text-sm text-foreground-muted">
        {page.totalItems === 0
          ? t('table.total', { count: 0 })
          : t('pagination.range', { from, to, total: page.totalItems })}
      </p>
      <div className="flex items-center gap-2">
        <Button variant="quiet" size="sm" disabled={!canGoBack} onClick={() => onPageChange?.(page.page - 1)}>
          <Icon name="chevron-left" size="sm" />
          {t('pagination.previous')}
        </Button>
        <p className="text-sm text-foreground">
          {t('pagination.pageOf', { page: page.page, totalPages: Math.max(page.totalPages, 1) })}
        </p>
        <Button
          variant="quiet"
          size="sm"
          disabled={!canGoForward}
          onClick={() => onPageChange?.(page.page + 1)}
        >
          {t('pagination.next')}
          <Icon name="chevron-right" size="sm" />
        </Button>
      </div>
    </nav>
  );
}

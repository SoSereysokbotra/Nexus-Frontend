import { cn } from '@/lib/cn';
import { t } from '@/lib/messages';
import { Icon } from './icon';

/**
 * One table for the whole site (standards UI-14, UI-44 to UI-47).
 *
 * - Numbers line up on the right with equal-width digits; text on the left.
 * - The header stays visible while scrolling and says which column is sorted.
 * - A wide table scrolls inside its own box, so the page never scrolls sideways on a phone.
 * - The table only shows what it is handed: sorting and paging happen in the API (UI-30).
 */
export type ColumnAlign = 'left' | 'right';

export type Column<TRow> = {
  readonly key: string;
  readonly header: string;
  readonly align?: ColumnAlign;
  readonly render: (row: TRow) => React.ReactNode;
  /** True when the API can sort by this column; the header then becomes a button (UI-45). */
  readonly sortField?: string;
  readonly width?: 'auto' | 'wide';
};

export type SortState = { readonly field: string; readonly direction: 'asc' | 'desc' };

export type TableProps<TRow> = {
  readonly columns: readonly Column<TRow>[];
  readonly rows: readonly TRow[];
  readonly rowKey: (row: TRow) => string;
  readonly caption: string;
  readonly sort?: SortState;
  readonly onSort?: (field: string) => void;
  readonly emptyMessage?: string;
};

export function Table<TRow>({
  columns,
  rows,
  rowKey,
  caption,
  sort,
  onSort,
  emptyMessage,
}: TableProps<TRow>) {
  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="sticky top-0 bg-surface">
          <tr className="border-b border-border text-left">
            {columns.map((column) => {
              const align = column.align ?? 'left';
              const sorted = sort?.field === column.sortField;
              const sortable = column.sortField !== undefined && onSort !== undefined;
              return (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={sorted ? (sort?.direction === 'asc' ? 'ascending' : 'descending') : undefined}
                  className={cn(
                    'whitespace-nowrap px-3 py-2 font-medium text-foreground-muted',
                    align === 'right' ? 'text-right' : 'text-left',
                    column.width === 'wide' ? 'min-w-64' : 'min-w-24',
                  )}
                >
                  {sortable ? (
                    <button
                      type="button"
                      onClick={() => onSort(column.sortField ?? '')}
                      className={cn(
                        'inline-flex items-center gap-1 hover:text-foreground',
                        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
                        align === 'right' ? 'flex-row-reverse' : '',
                      )}
                    >
                      {column.header}
                      <Icon
                        name={sorted ? (sort?.direction === 'asc' ? 'sort-asc' : 'sort-desc') : 'sort-desc'}
                        size="sm"
                        className={sorted ? 'text-foreground' : 'text-foreground-muted opacity-40'}
                      />
                      <span className="sr-only">
                        {sorted
                          ? t(sort?.direction === 'asc' ? 'table.sortedAsc' : 'table.sortedDesc')
                          : t('table.sortBy', { column: column.header })}
                      </span>
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-3 py-8 text-center text-foreground-muted">
                {emptyMessage ?? t('table.empty')}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={rowKey(row)} className="border-b border-border last:border-b-0">
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={cn(
                      'px-3 py-2 align-top text-foreground',
                      column.align === 'right' ? 'text-right tabular-nums' : 'text-left',
                    )}
                  >
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

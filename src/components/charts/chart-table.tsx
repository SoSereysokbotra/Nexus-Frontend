import { cn } from '@/lib/cn';
import { t } from '@/lib/messages';
import type { ChartSeries } from '@/lib/chart';

/**
 * The same values as a table (standards UI-42).
 *
 * It reads the very points the chart draws, so the two can never disagree.
 */
export type ChartTableProps = {
  readonly series: readonly ChartSeries[];
  readonly caption?: string;
  readonly className?: string;
};

export function ChartTable({ series, caption, className }: ChartTableProps) {
  const first = series[0];
  if (first === undefined) return null;
  return (
    <div className={cn('w-full overflow-x-auto', className)}>
      <table className="w-full border-collapse text-sm">
        <caption className="sr-only">{caption ?? t('chart.tableCaption')}</caption>
        <thead>
          <tr className="border-b border-border text-left">
            <th scope="col" className="px-3 py-2 font-medium text-foreground-muted">
              {t('chart.xColumn')}
            </th>
            {series.map((one) => (
              <th key={one.name} scope="col" className="px-3 py-2 text-right font-medium text-foreground-muted">
                {one.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {first.points.map((point, index) => (
            <tr key={point.label} className="border-b border-border last:border-b-0">
              <th scope="row" className="px-3 py-2 text-left font-normal text-foreground">
                {point.label}
              </th>
              {series.map((one) => {
                const cell = one.points[index];
                return (
                  <td key={one.name} className="px-3 py-2 text-right tabular-nums text-foreground" title={cell?.note}>
                    {cell === undefined ? t('numbers.reason.missing') : cell.display}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

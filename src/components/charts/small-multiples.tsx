import { maxValue, niceCeiling, type ChartSeries } from '@/lib/chart';
import { cn } from '@/lib/cn';
import { t } from '@/lib/messages';

/**
 * Small multiples: one small chart per type, all on the same scale (standards UI-39).
 *
 * Five policy types cannot be told apart as five shades of gray, so each type gets its own
 * plot. They share one ceiling, so a taller line means more, whichever box it is in.
 */
export type SmallMultiplesProps = {
  readonly series: readonly ChartSeries[];
  readonly title: string;
  readonly className?: string;
};

const CELL_WIDTH = 200;
const CELL_HEIGHT = 72;
const PAD = 8;

export function SmallMultiples({ series, title, className }: SmallMultiplesProps) {
  if (series.length === 0) return <p className="text-sm text-foreground-muted">{t('chart.noData')}</p>;
  const ceiling = niceCeiling(maxValue(series));

  return (
    <div className={cn('grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3', className)}>
      {series.map((one) => {
        const points = one.points;
        const x = (index: number): number =>
          points.length <= 1
            ? PAD + (CELL_WIDTH - PAD * 2) / 2
            : PAD + (index * (CELL_WIDTH - PAD * 2)) / (points.length - 1);
        const y = (value: number): number =>
          CELL_HEIGHT - PAD - (value / ceiling) * (CELL_HEIGHT - PAD * 2);

        const path = points
          .map((point, index) =>
            point.value === null
              ? null
              : `${index === 0 || points[index - 1]?.value === null ? 'M' : 'L'}${x(index).toFixed(1)} ${y(point.value).toFixed(1)}`,
          )
          .filter((segment): segment is string => segment !== null)
          .join(' ');
        const last = points[points.length - 1];
        const first = points[0];

        return (
          <figure key={one.name} className="flex flex-col gap-1">
            <figcaption className="flex items-baseline justify-between gap-2">
              <span className="text-sm font-medium text-foreground">{one.name}</span>
              <span className="text-sm tabular-nums text-foreground-muted">{last?.display ?? t('numbers.reason.missing')}</span>
            </figcaption>
            <svg
              viewBox={`0 0 ${CELL_WIDTH} ${CELL_HEIGHT}`}
              className="h-auto w-full"
              role="img"
              aria-label={`${title}: ${one.name}, from ${first?.display ?? '—'} to ${last?.display ?? '—'}`}
            >
              <line
                x1={PAD}
                x2={CELL_WIDTH - PAD}
                y1={CELL_HEIGHT - PAD}
                y2={CELL_HEIGHT - PAD}
                className="stroke-chart-grid"
                strokeWidth="1"
              />
              <path d={path} fill="none" strokeWidth="1.5" className="stroke-chart-1" />
              {last?.value === null || last === undefined ? null : (
                <circle cx={x(points.length - 1)} cy={y(last.value)} r="2.5" className="fill-chart-1" />
              )}
            </svg>
            <p className="text-xs text-foreground-muted">
              {first?.label ?? ''} – {last?.label ?? ''}
            </p>
          </figure>
        );
      })}
    </div>
  );
}

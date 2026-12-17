import { cn } from '@/lib/cn';
import type { ChartSeries } from '@/lib/chart';

/**
 * A very small line, for a table cell or a card (standards UI-38).
 *
 * It carries no axis and no words: the number beside it says the value, and the chart says the
 * shape. Its own scale is its own range, so a sparkline shows change, never size.
 */
export type SparklineProps = {
  readonly series: ChartSeries;
  readonly title: string;
  readonly className?: string;
};

const WIDTH = 96;
const HEIGHT = 24;
const PAD = 2;

export function Sparkline({ series, title, className }: SparklineProps) {
  const values = series.points.map((point) => point.value);
  const numbers = values.filter((value): value is number => value !== null);
  if (numbers.length === 0) return null;
  const min = Math.min(...numbers);
  const max = Math.max(...numbers);
  const span = max - min || 1;
  const x = (index: number): number =>
    values.length <= 1 ? WIDTH / 2 : PAD + (index * (WIDTH - PAD * 2)) / (values.length - 1);
  const y = (value: number): number => HEIGHT - PAD - ((value - min) / span) * (HEIGHT - PAD * 2);

  const path = values
    .map((value, index) =>
      value === null
        ? null
        : `${index === 0 || values[index - 1] === null ? 'M' : 'L'}${x(index).toFixed(1)} ${y(value).toFixed(1)}`,
    )
    .filter((segment): segment is string => segment !== null)
    .join(' ');

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className={cn('h-6 w-24', className)}
      role="img"
      aria-label={title}
      preserveAspectRatio="none"
    >
      <title>{title}</title>
      <path d={path} fill="none" strokeWidth="1.5" className="stroke-chart-1" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

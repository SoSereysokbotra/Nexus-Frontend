'use client';

import { useState } from 'react';

import { maxValue, niceCeiling, type ChartSeries } from '@/lib/chart';
import { cn } from '@/lib/cn';
import { t } from '@/lib/messages';

/**
 * Horizontal bars, sorted, starting at zero (standards UI-38, UI-40).
 *
 * "Which is bigger?" is the question this form answers. The name is written at the end of the
 * bar in text colour, so the chart needs no legend and no second shade.
 */
export type BarChartProps = {
  readonly series: readonly ChartSeries[];
  readonly title: string;
  readonly className?: string;
};

const ROW_HEIGHT = 34;
const TRACK_WIDTH = 520;
const NAME_WIDTH = 140;
const VALUE_WIDTH = 120;

export function BarChart({ series, title, className }: BarChartProps) {
  const [active, setActive] = useState<{ series: number; point: number } | null>(null);
  const one = series[0];
  if (one === undefined) return <p className="text-sm text-foreground-muted">{t('chart.noData')}</p>;

  const ceiling = niceCeiling(maxValue(series));
  const height = Math.max(one.points.length, 1) * ROW_HEIGHT + 8;
  const width = NAME_WIDTH + TRACK_WIDTH + VALUE_WIDTH;
  const activePoint = active === null ? undefined : series[active.series]?.points[active.point];

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full"
        role="img"
        aria-label={title}
        preserveAspectRatio="xMinYMin meet"
      >
        <title>{title}</title>
        <line
          x1={NAME_WIDTH}
          x2={NAME_WIDTH}
          y1={0}
          y2={height}
          className="stroke-chart-grid"
          strokeWidth="1"
        />
        {series.map((each, seriesIndex) =>
          each.points.map((point, index) => {
            const barWidth = point.value === null ? 0 : (point.value / ceiling) * TRACK_WIDTH;
            const top = index * ROW_HEIGHT + 6;
            const isActive = active?.series === seriesIndex && active.point === index;
            return (
              <g
                key={point.label}
                tabIndex={0}
                role="button"
                aria-label={`${point.label}: ${point.display}${point.note === undefined ? '' : ` (${point.note})`}`}
                onMouseEnter={() => setActive({ series: seriesIndex, point: index })}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive({ series: seriesIndex, point: index })}
                onBlur={() => setActive(null)}
              >
                <text
                  x={NAME_WIDTH - 10}
                  y={top + 14}
                  textAnchor="end"
                  className="fill-foreground text-xs"
                >
                  {point.label}
                </text>
                {point.value === null ? null : (
                  <rect
                    x={NAME_WIDTH + 1}
                    y={top + 2}
                    width={Math.max(barWidth, 1)}
                    height={16}
                    className={
                      seriesIndex === 0
                        ? isActive
                          ? 'fill-chart-1'
                          : 'fill-chart-1 opacity-80'
                        : 'fill-chart-2'
                    }
                  />
                )}
                <text
                  x={NAME_WIDTH + TRACK_WIDTH + 10}
                  y={top + 14}
                  className="fill-foreground text-xs tabular-nums"
                >
                  {point.display}
                </text>
              </g>
            );
          }),
        )}
      </svg>
      <p aria-live="polite" className="min-h-5 text-sm text-foreground">
        {active === null || activePoint === undefined
          ? t('chart.tooltipHint')
          : `${activePoint.label} — ${series[active.series]?.name ?? ''}: ${activePoint.display}`}
      </p>
    </div>
  );
}

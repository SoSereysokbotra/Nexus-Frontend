'use client';

import { useState } from 'react';

import { maxValue, niceCeiling, ticks, type ChartSeries } from '@/lib/chart';
import { cn } from '@/lib/cn';
import { limits } from '@/config/limits';
import { t } from '@/lib/messages';

/**
 * A line chart (standards UI-38 to UI-43).
 *
 * - One plot, at most two series: `chart-1` solid for the main one, `chart-2` dashed for the
 *   comparison. Two lines always differ in style as well as shade (UI-40).
 * - One scale, starting at zero. Never two y-axes (UI-41).
 * - Null is a gap, never a point at zero, and no line is drawn through it (UI-33).
 * - Quiet: thin marks, a few light grid lines, no border, no shadow, no entrance animation.
 * - Every mark answers a keyboard, and the exact value appears in one line under the plot.
 */
const WIDTH = 720;
const HEIGHT = 260;
const PAD = { left: 56, right: 104, top: 16, bottom: 32 } as const;

const STROKE = { solid: 'stroke-chart-1', dashed: 'stroke-chart-2' } as const;
const MARK = { solid: 'fill-chart-1', dashed: 'fill-chart-2' } as const;

export type LineChartProps = {
  readonly series: readonly ChartSeries[];
  /** A label for a screen reader: what the picture shows. */
  readonly title: string;
  readonly className?: string;
};

export function LineChart({ series, title, className }: LineChartProps) {
  const [active, setActive] = useState<{ series: number; point: number } | null>(null);
  const first = series[0];
  if (first === undefined) return <p className="text-sm text-foreground-muted">{t('chart.noData')}</p>;

  const labels = first.points.map((point) => point.label);
  const ceiling = niceCeiling(maxValue(series));
  const plotWidth = WIDTH - PAD.left - PAD.right;
  const plotHeight = HEIGHT - PAD.top - PAD.bottom;
  const x = (index: number): number =>
    labels.length <= 1 ? PAD.left + plotWidth / 2 : PAD.left + (index * plotWidth) / (labels.length - 1);
  const y = (value: number): number => PAD.top + plotHeight - (value / ceiling) * plotHeight;

  const activePoint =
    active === null ? undefined : series[active.series]?.points[active.point];

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="h-auto w-full"
        role="img"
        aria-label={title}
        preserveAspectRatio="xMidYMid meet"
      >
        <title>{title}</title>
        {ticks(ceiling, limits.chartTicks).map((tick) => (
          <g key={tick}>
            <line
              x1={PAD.left}
              x2={PAD.left + plotWidth}
              y1={y(tick)}
              y2={y(tick)}
              className="stroke-chart-grid"
              strokeWidth="1"
            />
            <text
              x={PAD.left - 8}
              y={y(tick) + 4}
              textAnchor="end"
              className="fill-foreground-muted text-xs"
            >
              {tick.toLocaleString('en-US')}
            </text>
          </g>
        ))}

        {series.map((one, seriesIndex) => {
          const segments: string[] = [];
          let current = '';
          one.points.forEach((point, index) => {
            if (point.value === null) {
              if (current !== '') segments.push(current);
              current = '';
              return;
            }
            const command = current === '' ? 'M' : 'L';
            current += `${command}${x(index).toFixed(1)} ${y(point.value).toFixed(1)} `;
          });
          if (current !== '') segments.push(current);
          const lastWithValue = [...one.points].reverse().find((point) => point.value !== null);
          const lastIndex = lastWithValue === undefined ? -1 : one.points.lastIndexOf(lastWithValue);

          return (
            <g key={one.name}>
              {segments.map((segment) => (
                <path
                  key={segment}
                  d={segment}
                  fill="none"
                  strokeWidth="1.5"
                  strokeDasharray={one.style === 'dashed' ? '5 4' : undefined}
                  className={STROKE[one.style]}
                />
              ))}
              {one.points.map((point, index) =>
                point.value === null ? null : (
                  <circle
                    key={point.label}
                    cx={x(index)}
                    cy={y(point.value)}
                    r={active?.series === seriesIndex && active.point === index ? 4.5 : 3}
                    className={MARK[one.style]}
                    tabIndex={0}
                    role="button"
                    aria-label={`${point.label}, ${one.name}: ${point.display}${point.note === undefined ? '' : ` (${point.note})`}`}
                    onMouseEnter={() => setActive({ series: seriesIndex, point: index })}
                    onMouseLeave={() => setActive(null)}
                    onFocus={() => setActive({ series: seriesIndex, point: index })}
                    onBlur={() => setActive(null)}
                  />
                ),
              )}
              {lastIndex >= 0 ? (
                <text
                  x={x(lastIndex) + 8}
                  y={y(one.points[lastIndex]?.value ?? 0) + 4}
                  className="fill-foreground text-xs"
                >
                  {one.name}
                </text>
              ) : null}
            </g>
          );
        })}

        {labels.map((label, index) => {
          const show =
            index === 0 || index === labels.length - 1 || index % Math.ceil(labels.length / 6) === 0;
          if (!show) return null;
          return (
            <text
              key={label}
              x={x(index)}
              y={HEIGHT - 8}
              textAnchor={index === 0 ? 'start' : index === labels.length - 1 ? 'end' : 'middle'}
              className="fill-foreground-muted text-xs"
            >
              {label}
            </text>
          );
        })}
      </svg>

      <p aria-live="polite" className="min-h-5 text-sm text-foreground">
        {active === null || activePoint === undefined
          ? t('chart.tooltipHint')
          : `${activePoint.label} — ${series[active.series]?.name ?? ''}: ${activePoint.display}${
              activePoint.note === undefined ? '' : ` (${activePoint.note})`
            }`}
      </p>
    </div>
  );
}

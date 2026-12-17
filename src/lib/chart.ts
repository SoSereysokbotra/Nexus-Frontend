/**
 * What a chart is given (standards UI-15, UI-38 to UI-43).
 *
 * A chart knows nothing about money, claims or the API. The page formats every value with
 * `lib/format` and hands over the number for the geometry and the text for the reader, so the
 * picture and the table beside it say exactly the same thing.
 */
export type ChartPoint = {
  /** The x-axis label: a month, a policy type, a day. */
  readonly label: string;
  /** The value the mark is drawn from. Null leaves a gap; no line is drawn through it (UI-33). */
  readonly value: number | null;
  /** The exact value, already formatted, for the tooltip and the table. */
  readonly display: string;
  /** A second line for the tooltip, e.g. why the value is missing. */
  readonly note?: string;
};

export type SeriesStyle = 'solid' | 'dashed';

export type ChartSeries = {
  readonly name: string;
  readonly style: SeriesStyle;
  readonly points: readonly ChartPoint[];
};

/** The largest value across the series, so every series shares one scale (UI-41). */
export function maxValue(series: readonly ChartSeries[]): number {
  let max = 0;
  for (const one of series) {
    for (const point of one.points) {
      if (point.value !== null && point.value > max) max = point.value;
    }
  }
  return max;
}

/** A round top for the y axis, so the ticks read as round numbers. */
export function niceCeiling(value: number): number {
  if (value <= 0) return 1;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const scaled = value / magnitude;
  const step = scaled <= 1 ? 1 : scaled <= 2 ? 2 : scaled <= 5 ? 5 : 10;
  return step * magnitude;
}

/** Ticks from zero to the ceiling, both ends included. */
export function ticks(ceiling: number, count: number): number[] {
  const step = ceiling / (count - 1);
  return Array.from({ length: count }, (_unused, index) => Math.round(step * index * 100) / 100);
}

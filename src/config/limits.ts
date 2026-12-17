/**
 * Sizes, counts and times that mean something (standards UI-1, UI-29).
 *
 * No component holds a number of its own: a page size or a refresh interval changed here
 * changes everywhere it is used.
 */
export const limits = {
  /** Rows per page for runs and overdue payments (UI-46). Chosen to fit 1280 px without a scroll. */
  tablePageSize: 25,
  /** The largest page the API will take (contract: `pageSize` maximum). */
  tablePageSizeMax: 200,
  /** Options in a page-size select. */
  tablePageSizeOptions: [25, 50, 100],

  /** Running pipelines are the only thing that refreshes by itself (UI-29). */
  statusRefreshMs: 30_000,

  /** How long one call to the data service may take before the page shows an error (UI-28). */
  requestTimeoutMs: 8_000,

  /** A Gold answer older than this is shown with a stale warning (UI-31). One missed daily publish. */
  dataStaleAfterHours: 26,

  /** How many rows a chart, a table preview or a "latest" list shows before it points at the full page. */
  previewRows: 5,
  /** Points per line chart, so a mark stays visible at 1280 px. */
  chartMaxPoints: 12,
  /** Ticks on a chart axis, including the two ends. */
  chartTicks: 4,

  /** Longest text a one-line note shows before it is cut; the reader gets the full text on the detail page. */
  noteMaxChars: 160,
} as const;

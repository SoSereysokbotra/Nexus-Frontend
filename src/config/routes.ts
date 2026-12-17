/**
 * Page addresses, in one place (standards UI-1, UI-47).
 *
 * A link is built from here, never typed in a component. Filters, sorting and the page number
 * go in the query string so that a link opens the same view; a customer is addressed by id only.
 */
export const routes = {
  overview: '/',
  pipelines: '/pipelines',
  run: (runId: string) => `/pipelines/${encodeURIComponent(runId)}`,
  quality: '/quality',
  datasets: '/datasets',
  dataset: (name: string) => `/datasets/${encodeURIComponent(name)}`,
  revenue: '/revenue',
  claims: '/claims',
  overdue: '/overdue',
  streaming: '/streaming',
  customer: (id: number) => `/customers/${id}`,
  styleguide: '/styleguide',
} as const;

export type RouteHref = string;

/** A query string value set, kept as strings so nothing is lost on the round trip. */
export type SearchParams = Readonly<Record<string, string | undefined>>;

/** Builds `path?query`, dropping empty values, with the keys in a stable order. */
export function withSearch(path: string, params: SearchParams): RouteHref {
  const entries = Object.entries(params)
    .filter((entry): entry is [string, string] => entry[1] !== undefined && entry[1] !== '')
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  if (entries.length === 0) return path;
  return `${path}?${entries.map(([key, value]) => `${key}=${encodeURIComponent(value)}`).join('&')}`;
}

/**
 * The one API client (standards UI-22, UI-24, UI-62).
 *
 * It runs on the Next.js server: the key is added here and never reaches the browser. Every
 * call is a GET, because the site is read-only (UI-64). Each answer comes back as a value the
 * page can switch on: the data, or a `PageProblem` in our own words (UI-28).
 */
import 'server-only';

import { env } from '@/config/env';
import { limits } from '@/config/limits';
import type { paths } from './generated/data-api-v1';
import { networkProblem, problemToPageProblem, unknownProblem, type PageProblem } from './problem';
import type { Freshness, Problem } from './types';

type QueryOf<P extends keyof paths> = NonNullable<
  paths[P] extends { get: { parameters: { query?: infer Q } } } ? Q : never
>;

type DataOf<P extends keyof paths> = paths[P] extends {
  get: { responses: { 200: { content: { 'application/json': infer R } } } };
}
  ? R
  : never;

export type ApiOk<T> = {
  readonly ok: true;
  readonly data: T;
  readonly freshness: Freshness;
  /** True when the service said its data is older than usual (`Warning: stale`, UI-28). */
  readonly stale: boolean;
  /** True when the stand-in server answered (UI-26), so the page shows the "Sample data" bar. */
  readonly sampleData: boolean;
};

export type ApiFail = { readonly ok: false; readonly problem: PageProblem };

export type ApiResult<T> = ApiOk<T> | ApiFail;

export type ApiRequest<P extends keyof paths> = {
  /** The path as the contract spells it, placeholders included. */
  readonly path: P;
  /** Values for the `{placeholders}` in the path. */
  readonly fill?: Readonly<Record<string, string>>;
  readonly query?: QueryOf<P>;
  /** The id the reader asked for, so a `404` can say which one (UI-28). */
  readonly id?: string;
};

function fillPath(template: string, fill: Readonly<Record<string, string>> | undefined): string {
  return template.replace(/\{(\w+)\}/g, (_match, name: string) => {
    const value = fill?.[name];
    if (value === undefined) {
      throw new Error(`apiGet: no value for {${name}} in ${template}`);
    }
    return encodeURIComponent(value);
  });
}

function buildSearch(query: object | undefined): string {
  if (query === undefined) return '';
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null) continue;
    const text = String(value);
    if (text === '') continue;
    params.set(key, text);
  }
  const search = params.toString();
  return search === '' ? '' : `?${search}`;
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return undefined;
  }
}

function hasFreshness(body: unknown): body is { freshness: Freshness } {
  if (typeof body !== 'object' || body === null) return false;
  const freshness = (body as { freshness?: unknown }).freshness;
  return typeof freshness === 'object' && freshness !== null;
}

export async function apiGet<P extends keyof paths>(
  request: ApiRequest<P>,
): Promise<ApiResult<DataOf<P>>> {
  const url = `${env.dataApiUrl}${fillPath(request.path, request.fill)}${buildSearch(request.query)}`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        'X-API-Key': env.dataApiKey,
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(limits.requestTimeoutMs),
    });
  } catch (error) {
    console.error(`data-api unreachable: GET ${request.path}`, error);
    return { ok: false, problem: networkProblem() };
  }

  const body = await readJson(response);

  if (!response.ok) {
    const problem = typeof body === 'object' && body !== null ? (body as Problem) : null;
    console.error(
      `data-api answered ${response.status} for GET ${request.path}: ${problem?.code ?? 'no code'}`,
    );
    return {
      ok: false,
      problem: problemToPageProblem(problem, { status: response.status, id: request.id ?? null }),
    };
  }

  if (!hasFreshness(body)) {
    console.error(`data-api answered ${response.status} for GET ${request.path} without freshness`);
    return { ok: false, problem: unknownProblem(response.status) };
  }

  const warnedStale = (response.headers.get('Warning') ?? '').includes('stale');
  return {
    ok: true,
    data: body as DataOf<P>,
    freshness: body.freshness,
    stale: warnedStale || body.freshness.stale,
    sampleData: body.freshness.sampleData,
  };
}

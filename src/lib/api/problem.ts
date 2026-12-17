/**
 * Turning a failure into our own words and a next step (standards UI-28).
 *
 * The API answers with RFC 9457 `problem+json`. A page never shows the server's `detail`, a
 * stack trace or a raw body (UI-66); it shows the message this file picks for the status and
 * type, next to the next thing the reader can do.
 */
import type { MessageKey } from '../messages';
import type { Problem } from './types';

export type ProblemKind =
  | 'forbidden'
  | 'notFound'
  | 'badRequest'
  | 'unavailable'
  | 'network'
  | 'unknown';

export type PageProblem = {
  readonly kind: ProblemKind;
  readonly status: number | null;
  readonly code: string | null;
  readonly field: string | null;
  /** The id that was asked for, so a 404 can say which one (UI-28). */
  readonly id: string | null;
  readonly messageKey: MessageKey;
  readonly values: Readonly<Record<string, string>>;
};

/** The status table of UI-28, in one place. */
export function problemFromStatus(
  status: number,
  input: { readonly field?: string | null; readonly id?: string | null } = {},
): PageProblem {
  const field = input.field ?? null;
  const id = input.id ?? null;
  const base = { status, code: null, field, id, values: {} } as const;

  if (status === 401 || status === 403) {
    return { ...base, kind: 'forbidden', messageKey: 'errors.forbidden' };
  }
  if (status === 404) {
    return id === null
      ? { ...base, kind: 'notFound', messageKey: 'errors.notFoundNoId' }
      : {
          ...base,
          kind: 'notFound',
          messageKey: 'errors.notFound',
          values: { id },
        };
  }
  if (status === 400) {
    return field === null
      ? { ...base, kind: 'badRequest', messageKey: 'errors.badRequestNoField' }
      : {
          ...base,
          kind: 'badRequest',
          messageKey: 'errors.badRequest',
          values: { field },
        };
  }
  if (status === 503) {
    return { ...base, kind: 'unavailable', messageKey: 'errors.unavailable' };
  }
  return { ...base, kind: 'unknown', messageKey: 'errors.unknown' };
}

/** A `problem+json` body and its status, made safe to show. */
export function problemToPageProblem(
  problem: Problem | null,
  response: { readonly status: number; readonly id?: string | null },
): PageProblem {
  const fromStatus = problemFromStatus(response.status, {
    field: problem?.field ?? null,
    id: response.id ?? null,
  });
  return {
    ...fromStatus,
    code: problem?.code ?? null,
  };
}

/** The site could not reach the service at all: a different next step from a `503`. */
export function networkProblem(): PageProblem {
  return {
    kind: 'network',
    status: null,
    code: null,
    field: null,
    id: null,
    messageKey: 'errors.network',
    values: {},
  };
}

/** An answer that was not the JSON the contract describes. */
export function unknownProblem(status: number | null): PageProblem {
  return {
    kind: 'unknown',
    status,
    code: null,
    field: null,
    id: null,
    messageKey: 'errors.unknown',
    values: {},
  };
}

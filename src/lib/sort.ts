/**
 * Sorting in the URL (standards UI-45, UI-47).
 *
 * The API sorts (UI-30); the address holds the field and direction, so a link opens the same
 * view. `sort=startedAt:desc` matches the contract's `sort` parameter exactly, which spares a
 * second spelling for the same idea.
 */
export type SortDirection = 'asc' | 'desc';

export type Sort<TField extends string = string> = {
  readonly field: TField;
  readonly direction: SortDirection;
};

export function parseSort<TField extends string>(
  raw: string | undefined,
  fields: readonly TField[],
  fallback: Sort<TField>,
): Sort<TField> {
  if (raw === undefined || raw === '') return fallback;
  const [field, direction, ...rest] = raw.split(':');
  if (rest.length > 0 || field === undefined || direction === undefined) return fallback;
  if (!fields.includes(field as TField)) return fallback;
  if (direction !== 'asc' && direction !== 'desc') return fallback;
  return { field: field as TField, direction };
}

export function formatSort<TField extends string>(sort: Sort<TField>): string {
  return `${sort.field}:${sort.direction}`;
}

/** Clicking the same column turns it around; a new column starts the way the API starts it. */
export function nextSort<TField extends string>(
  current: Sort<TField>,
  field: TField,
  firstDirection: SortDirection = 'desc',
): Sort<TField> {
  if (current.field !== field) return { field, direction: firstDirection };
  return { field, direction: current.direction === 'asc' ? 'desc' : 'asc' };
}

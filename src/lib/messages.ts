import en from '@/messages/en.json';

/** Every word a person reads lives in messages/en.json (standards UI-1, UI-61). */
export type Messages = typeof en;

type Path<T> = T extends string
  ? []
  : { [K in keyof T & string]: [K, ...Path<T[K]>] }[keyof T & string];

type Join<T extends string[]> = T extends [infer H extends string, ...infer R extends string[]]
  ? R extends []
    ? H
    : `${H}.${Join<R>}`
  : never;

/** A key such as `pipelines.title`. A missing word fails the build. */
export type MessageKey = Join<Path<Messages>>;

const messages: Messages = en;

function lookup(key: string): string | undefined {
  let node: unknown = messages;
  for (const part of key.split('.')) {
    if (typeof node !== 'object' || node === null || !(part in node)) return undefined;
    node = (node as Record<string, unknown>)[part];
  }
  return typeof node === 'string' ? node : undefined;
}

/**
 * The one way a component gets words. `{name}` placeholders are filled from `values`.
 * Throws in development when a key is missing, so a typo never reaches a page.
 */
export function t(key: MessageKey, values?: Readonly<Record<string, string | number>>): string {
  const text = lookup(key);
  if (text === undefined) {
    throw new Error(`messages/en.json has no text at "${key}"`);
  }
  if (values === undefined) return text;
  return text.replace(/\{(\w+)\}/g, (_match, name: string) => {
    const value = values[name];
    if (value === undefined) {
      throw new Error(`messages/en.json "${key}" has no value for {${name}}`);
    }
    return String(value);
  });
}

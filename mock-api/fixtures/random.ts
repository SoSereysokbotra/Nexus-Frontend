/**
 * Deterministic sample values for the stand-in server (standards UI-26).
 *
 * The same seed gives the same numbers on every run, so a screenshot or a test says something
 * stable. Nothing here is a real customer, policy or payment.
 */

/** A small seeded generator, so the sample data is the same every time. */
export function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A whole number in [min, max]. */
export function intBetween(next: () => number, min: number, max: number): number {
  return min + Math.floor(next() * (max - min + 1));
}

/** A number in [min, max] with 2 decimals, as a decimal string. */
export function decimalBetween(next: () => number, min: number, max: number): string {
  return (min + next() * (max - min)).toFixed(2);
}

const HEX = '0123456789abcdef';

/** A 16-character id, the length `platform_meta` uses for `batch_id` and `run_id`. */
export function hex16(next: () => number): string {
  let out = '';
  for (let i = 0; i < 16; i += 1) {
    out += HEX[intBetween(next, 0, 15)];
  }
  return out;
}

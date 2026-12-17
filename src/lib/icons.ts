/**
 * The one icon set (standards UI-51, UI-1). One line style, drawn at 1.5 px, no emoji.
 *
 * A name is a meaning, not a picture: a status map says which icon goes with a status, and no
 * page writes an SVG of its own.
 */
export const ICON_NAMES = [
  'passed',
  'warning',
  'running',
  'failed',
  'unknown',
  'info',
  'empty',
  'clock',
  'chevron-left',
  'chevron-right',
  'chevron-down',
  'sort-asc',
  'sort-desc',
  'external',
  'menu',
  'close',
] as const;

export type IconName = (typeof ICON_NAMES)[number];

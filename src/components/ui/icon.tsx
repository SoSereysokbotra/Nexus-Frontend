import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';
import type { IconName } from '@/lib/icons';

/**
 * The one icon set (standards UI-1, UI-51): one line style, drawn at 1.5 px, no emoji.
 *
 * A page writes `<Icon name="failed" />`, never an SVG of its own. The paths are inline so the
 * first paint needs no extra request and the icon takes the colour of the text around it.
 */
const PATHS: Record<IconName, ReactNode> = {
  passed: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8.2 12.3l2.6 2.6 5-5.4" />
    </>
  ),
  warning: (
    <>
      <path d="M12 4.5l8 14H4l8-14z" />
      <path d="M12 9.5v4" />
      <path d="M12 16.3v.2" />
    </>
  ),
  running: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  failed: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9 9l6 6M15 9l-6 6" />
    </>
  ),
  unknown: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 12h7" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.5" />
      <path d="M12 7.6v.2" />
    </>
  ),
  empty: (
    <>
      <path d="M4 13.5l2.2-7A1.5 1.5 0 017.6 5.5h8.8a1.5 1.5 0 011.4 1l2.2 7" />
      <path d="M4 13.5h4l1 2.5h6l1-2.5h4v4a1.5 1.5 0 01-1.5 1.5h-13A1.5 1.5 0 014 17.5v-4z" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  'chevron-left': <path d="M14 6l-6 6 6 6" />,
  'chevron-right': <path d="M10 6l6 6-6 6" />,
  'chevron-down': <path d="M6 10l6 6 6-6" />,
  'sort-asc': <path d="M12 19V5m0 0l-5 5m5-5l5 5" />,
  'sort-desc': <path d="M12 5v14m0 0l5-5m-5 5l-5-5" />,
  external: (
    <>
      <path d="M14 5h5v5" />
      <path d="M19 5l-8 8" />
      <path d="M11 5H6.5A1.5 1.5 0 005 6.5v11A1.5 1.5 0 006.5 19h11a1.5 1.5 0 001.5-1.5V13" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
};

const SIZES = { sm: 'w-3.5 h-3.5', md: 'w-4 h-4', lg: 'w-5 h-5' } as const;

export type IconProps = {
  readonly name: IconName;
  readonly size?: keyof typeof SIZES;
  readonly className?: string;
  /** Icons beside a word are hidden from a screen reader; a lone icon needs a label. */
  readonly title?: string;
};

export function Icon({ name, size = 'md', className, title }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn('shrink-0', SIZES[size], className)}
      role={title === undefined ? undefined : 'img'}
      aria-hidden={title === undefined ? true : undefined}
      focusable="false"
    >
      {title === undefined ? null : <title>{title}</title>}
      {PATHS[name]}
    </svg>
  );
}

import type { MessageKey } from '@/lib/messages';
import { routes } from './routes';

/**
 * The side menu (standards UI-48).
 *
 * A page is added here in the same change that builds it, so the menu never links to a page
 * that is not there. The order is the order of the questions a reader arrives with: is it
 * healthy, what ran, what failed, what data is there, what does the money say.
 */
export type NavItem = {
  readonly href: string;
  readonly labelKey: MessageKey;
  /** Shown in development only, like the styleguide itself (UI-18). */
  readonly devOnly?: boolean;
};

export const navItems: readonly NavItem[] = [
  { href: routes.overview, labelKey: 'nav.overview' },
  { href: routes.pipelines, labelKey: 'nav.pipelines' },
  { href: routes.quality, labelKey: 'nav.quality' },
  { href: routes.datasets, labelKey: 'nav.datasets' },
  { href: routes.revenue, labelKey: 'nav.revenue' },
  { href: routes.claims, labelKey: 'nav.claims' },
  { href: routes.overdue, labelKey: 'nav.overdue' },
  { href: routes.streaming, labelKey: 'nav.streaming' },
  { href: routes.styleguide, labelKey: 'nav.styleguide', devOnly: true },
];

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';
import { navItems } from '@/config/nav';
import { routes } from '@/config/routes';
import { t } from '@/lib/messages';
import { SkipLink } from './page-header';

/**
 * Every page uses the same shell (standards UI-48, UI-59).
 *
 * It sets the side menu, the page width, the title position and the spacing; a page never sets
 * its own. On a narrow screen the menu becomes one row of links above the content, so nothing
 * is hidden behind a button.
 */
export type AppShellProps = {
  readonly children: ReactNode;
  readonly showDevPages: boolean;
};

export function AppShell({ children, showDevPages }: AppShellProps) {
  const pathname = usePathname();
  const items = navItems.filter((item) => showDevPages || item.devOnly !== true);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SkipLink />
      <header className="sticky top-0 z-index-header flex h-14 items-center border-b border-border bg-surface px-4 md:px-6">
        <Link
          href={routes.overview}
          className="rounded-sm font-sans text-base font-semibold tracking-tight text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          {t('app.name')}
        </Link>
      </header>
      <div className="mx-auto flex w-full max-w-7xl flex-col md:flex-row">
        <nav
          aria-label={t('nav.label')}
          className="border-b border-border md:w-52 md:shrink-0 md:border-b-0 md:border-r"
        >
          <ul className="flex gap-1 overflow-x-auto px-2 py-2 md:flex-col md:py-4">
            {items.map((item) => {
              const active = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'block rounded-md px-3 py-1.5 text-sm whitespace-nowrap',
                      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
                      active
                        ? 'bg-surface-muted font-medium text-foreground'
                        : 'text-foreground-muted hover:bg-surface-muted hover:text-foreground',
                    )}
                  >
                    {t(item.labelKey)}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <main id="main" className="min-w-0 flex-1 px-4 py-6 md:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}

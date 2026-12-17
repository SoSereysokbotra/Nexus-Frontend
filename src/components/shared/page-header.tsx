import type { ReactNode } from 'react';

import { t } from '@/lib/messages';
import { FreshnessNote } from './freshness-note';
import type { Freshness } from '@/lib/api/types';

/**
 * One page answers one question, written in its title area (standards UI-49).
 *
 * The question is the easiest thing to read; the answer sits right under it, and details follow.
 * Every page is built from this, so the title position and spacing are the same everywhere.
 */
export type PageHeaderProps = {
  readonly title: string;
  readonly question: string;
  readonly freshness?: Freshness;
  readonly actions?: ReactNode;
};

export function PageHeader({ title, question, freshness, actions }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-2 border-b border-border pb-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-sans text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
          <p className="mt-1 text-base text-foreground">{question}</p>
        </div>
        {actions === undefined ? null : <div className="flex items-center gap-2">{actions}</div>}
      </div>
      {freshness === undefined ? null : <FreshnessNote freshness={freshness} />}
    </header>
  );
}

/** A section inside a page, with the same heading level everywhere. */
export function Section({
  title,
  children,
  className,
}: {
  readonly title: string;
  readonly children: ReactNode;
  readonly className?: string;
}) {
  return (
    <section className={className}>
      <h2 className="mb-3 text-base font-semibold text-foreground">{title}</h2>
      {children}
    </section>
  );
}

export function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-index-toast focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-on-primary"
    >
      {t('app.skipToContent')}
    </a>
  );
}

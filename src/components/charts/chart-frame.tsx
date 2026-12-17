'use client';

import { useState, type ReactNode } from 'react';

import { cn } from '@/lib/cn';
import { t } from '@/lib/messages';
import { Icon } from '../ui/icon';

/**
 * A chart with a title and the same values as a table (standards UI-42, UI-43).
 *
 * Every chart can be read without seeing it: the title says what it shows, the marks answer a
 * keyboard, and the "View as table" switch swaps the picture for the numbers behind it.
 */
export type ChartFrameProps = {
  readonly title: string;
  readonly description?: string;
  readonly children: ReactNode;
  readonly table: ReactNode;
};

export function ChartFrame({ title, description, children, table }: ChartFrameProps) {
  const [showTable, setShowTable] = useState(false);
  return (
    <figure className="flex flex-col gap-3">
      <figcaption>
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        {description === undefined ? null : (
          <p className="mt-0.5 text-sm text-foreground-muted">{description}</p>
        )}
      </figcaption>
      {showTable ? <div>{table}</div> : children}
      <button
        type="button"
        onClick={() => setShowTable((current) => !current)}
        aria-pressed={showTable}
        className={cn(
          'inline-flex w-fit items-center gap-1.5 rounded-md border border-border-strong px-2.5 py-1 text-sm text-foreground',
          'hover:bg-surface-muted',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
        )}
      >
        <Icon name="chevron-down" size="sm" />
        {showTable ? t('table.viewAsChart') : t('table.viewAsTable')}
      </button>
    </figure>
  );
}

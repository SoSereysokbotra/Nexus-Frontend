import { formatDate } from '@/lib/format';
import { formatDateTime } from '@/lib/format';
import { t } from '@/lib/messages';
import type { Freshness } from '@/lib/api/types';
import { StatusNotice } from '../ui/status-badge';
import { staleAppearance, sampleDataAppearance } from '@/lib/status';

/**
 * Every page with data says how fresh it is (standards UI-31, UI-36).
 *
 * The dates come from the API's `freshness` (A2); the page never works freshness out itself.
 * Stale data is shown, with a visible warning: hiding it would leave a reader with nothing.
 */
export type FreshnessNoteProps = {
  readonly freshness: Freshness;
  readonly className?: string;
};

export function FreshnessNote({ freshness, className }: FreshnessNoteProps) {
  const published =
    freshness.publishedAt === null
      ? t('freshness.neverPublished')
      : t('freshness.published', { at: formatDateTime(freshness.publishedAt) });

  return (
    <div className={className}>
      <p className="text-sm text-foreground-muted">
        {t('freshness.label', { date: formatDate(freshness.asOf) })} · {published}
      </p>
      {freshness.stale ? (
        <StatusNotice
          appearance={staleAppearance}
          title={t('stale.title')}
          body={
            freshness.staleReason === null || freshness.staleReason === undefined
              ? t('stale.body')
              : t('stale.reason', { reason: freshness.staleReason })
          }
          className="mt-2"
        />
      ) : null}
    </div>
  );
}

/**
 * The "Sample data" bar (standards UI-26).
 *
 * It appears whenever the API marks its answer as sample data, and it disappears by itself when
 * the real `data-api-service` answers instead. No code has to remember to remove it.
 */
export function SampleDataBar({ freshness }: { readonly freshness: Freshness }) {
  if (!freshness.sampleData) return null;
  return (
    <StatusNotice
      appearance={sampleDataAppearance}
      title={t('sampleData.bar')}
      body={t('sampleData.detail')}
      className="rounded-none border-b border-border"
    />
  );
}

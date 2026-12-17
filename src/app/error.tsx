'use client';

import { ErrorState } from '@/components/ui/states';

export default function Error({ error, reset }: { readonly error: Error; readonly reset: () => void }) {
  return (
    <div className="flex flex-col gap-4">
      <ErrorState message={error.message} />
      <button type="button" onClick={reset} className="text-sm text-foreground underline">
        Try again
      </button>
    </div>
  );
}

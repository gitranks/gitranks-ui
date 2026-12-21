'use client';

import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';

/** A row's line, and why its last change did not save under it. */
export function RowValue({
  id,
  line,
  error,
  retry,
}: {
  id: string;
  line: ReactNode;
  error: string | null;
  /** A second save that failed after the row's own: what did not save, and a button to send it again. */
  retry?: { line: string; onRetry: () => void; pending: boolean };
}) {
  return (
    <>
      <span id={id} className="block text-pretty">
        {line}
      </span>
      {error ? (
        <span role="alert" className="mt-1 block font-medium text-destructive">
          {error}
        </span>
      ) : null}
      {retry ? (
        <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1" data-time-zone-unsaved="">
          <span role="alert" className="font-medium text-destructive">
            {retry.line}
          </span>
          <Button
            type="button"
            variant="link"
            className="h-auto p-0 max-sm:min-h-11"
            aria-disabled={retry.pending || undefined}
            onClick={retry.onRetry}
          >
            Try again
          </Button>
        </span>
      ) : null}
    </>
  );
}

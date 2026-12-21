'use client';

import Link from 'next/link';
import { useEffect } from 'react';

import { Button } from '@/components/ui/button';
import { HEADING } from '@/components/workspace/ui/primitives';

/**
 * What Next hands an error boundary. `retry` reads the segment from the server again and re-renders it; `reset` only
 * re-renders what the browser holds, so a failed server read comes straight back. "Try again" uses `retry`.
 */
type ErrorProps = { error: Error & { digest?: string }; reset: () => void; retry?: () => void };

/** Where a "try again" page reports what it caught, for the server's log (`app/api/page-error/route.ts`). */
export const PAGE_ERROR_PATH = '/api/page-error';
/** The most of a browser error's message a report sends. */
const REPORT_MESSAGE_LENGTH = 120;

/**
 * What the page caught, sent once for the server's log: the page's path (no query), the server error's digest, the
 * error's name, and a browser error's message. Never awaited, and any failure of its own is let go.
 */
export function reportPageError(error: ErrorProps['error']) {
  try {
    const body = JSON.stringify({
      path: globalThis.location?.pathname ?? '',
      digest: error?.digest ?? '',
      name: error?.name ?? '',
      // A server error's message is Next's own words: its digest is the key. A browser error's, cut short.
      message: error?.digest ? '' : (error?.message ?? '').slice(0, REPORT_MESSAGE_LENGTH),
    });
    void fetch(PAGE_ERROR_PATH, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // The report is a help, never the page's.
  }
}

/**
 * A page that could not load its data: an outage, never "not found". Its heading and line, then "Try again". What it
 * caught is reported once for the server's log.
 */
function TryAgain({ error, reset, retry, title, text }: ErrorProps & { title: string; text: string }) {
  useEffect(() => reportPageError(error), [error]);
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col items-start gap-3 px-4 pt-12 pb-16">
      <h1 className={HEADING.page}>{title}</h1>
      <p className="text-muted-foreground">{text}</p>
      <div className="flex flex-wrap items-center gap-4">
        <Button type="button" onClick={retry ?? reset} className="min-h-11 px-5 font-semibold">
          Try again
        </Button>
        <Link href="/" prefetch={false} className="text-sm font-semibold text-link">
          Back to GitRanks
        </Link>
      </div>
    </main>
  );
}

/** A Contribute page, or a workspace page under `/my`, that could not load its data. */
export function ContributeError({ error, reset, retry }: ErrorProps) {
  return (
    <TryAgain
      error={error}
      reset={reset}
      retry={retry}
      title="Contribute did not load"
      text="Your data is safe; we could not read it just now. Try again in a minute."
    />
  );
}

/** A Learn page that could not load its data. */
export function LearnError({ error, reset, retry }: ErrorProps) {
  return (
    <TryAgain
      error={error}
      reset={reset}
      retry={retry}
      title="This page did not load"
      text="Your progress is safe; we could not read it just now. Try again in a minute."
    />
  );
}

/** A player's page under `/my`, which both products open, that could not load its data: it names neither. */
export function SharedPageError({ error, reset, retry }: ErrorProps) {
  return (
    <TryAgain
      error={error}
      reset={reset}
      retry={retry}
      title="This page did not load"
      text="Your work is safe; we could not read it just now. Try again in a minute."
    />
  );
}

/** Any other page that could not load its data (the site's own boundary, under the site's header): it names no product. */
export function SiteError({ error, reset, retry }: ErrorProps) {
  return (
    <TryAgain
      error={error}
      reset={reset}
      retry={retry}
      title="This page did not load"
      text="We could not read it just now. Try again in a minute."
    />
  );
}

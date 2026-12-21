'use client';

import { useEffect } from 'react';

import { reportPageError } from '@/components/workspace/shell/try-again';

import './globals.css';

/**
 * The root layout itself threw: nothing of the site's frame can be drawn, so this page brings its own `html` and
 * `body`, a heading, "Try again" and the way home. What it caught is reported once for the server's log.
 */
export default function GlobalError({
  error,
  reset,
  retry,
}: {
  error: Error & { digest?: string };
  reset: () => void;
  retry?: () => void;
}) {
  useEffect(() => reportPageError(error), [error]);
  return (
    <html lang="en">
      <head>
        <title>This page did not load | GitRanks</title>
      </head>
      <body className="bg-background text-foreground antialiased">
        <main className="mx-auto flex w-full max-w-3xl flex-col items-start gap-3 px-4 pt-12 pb-16">
          <h1 className="text-2xl font-semibold">This page did not load</h1>
          <p className="text-muted-foreground">We could not read it just now. Try again in a minute.</p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={retry ?? reset}
              className="min-h-11 rounded-md bg-primary px-5 font-semibold text-primary-foreground"
            >
              Try again
            </button>
            {/* A plain link: the router may be what failed. */}
            <a href="/" className="text-sm font-semibold text-link">
              Back to GitRanks
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}

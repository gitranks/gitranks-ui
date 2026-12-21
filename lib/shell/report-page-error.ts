/** Where a "try again" page reports what it caught, for the server's log (`app/api/page-error/route.ts`). */
export const PAGE_ERROR_PATH = '/api/page-error';
/** The most of a browser error's message a report sends. */
const REPORT_MESSAGE_LENGTH = 120;

/**
 * What the page caught, sent once for the server's log: the page's path (no query), the server error's digest, the
 * error's name, and a browser error's message. Never awaited, and any failure of its own is let go.
 */
export function reportPageError(error: Error & { digest?: string }) {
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

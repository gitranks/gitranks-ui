/**
 * Sent with a draft of a findings page. Its address is its only lock, so it goes nowhere: no cache keeps the answer, no
 * search engine lists it, a link passes no address on, and the browser asks nothing of another host.
 */
export const FINDINGS_DRAFT_HEADERS = {
  'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex, nofollow',
  'Referrer-Policy': 'no-referrer',
  'Content-Security-Policy': [
    "default-src 'self'",
    // The site's own scripts and styles stand in the page; the development server evaluates its own.
    `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "frame-ancestors 'none'",
    "base-uri 'none'",
    "form-action 'self'",
  ].join('; '),
} as const;

/** The addresses these headers are for, as `next.config.ts` writes them. */
export const FINDINGS_DRAFT_SOURCE = '/findings/draft/:path*';

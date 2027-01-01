import { PRIVATE_NO_STORE } from '@/lib/api/respond';
import { absoluteUrl } from '@/lib/seo/site';

/** An hour in a shared cache and none in a browser: what is withdrawn must be gone soon. */
const SHARED_HOUR = 'public, max-age=0, s-maxage=3600';
const PLAIN = { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': PRIVATE_NO_STORE };

export const findingsTextMissing = (): Response => new Response('Not found.\n', { status: 404, headers: PLAIN });

/**
 * An answer made of the findings the site holds: nobody keeps any but a good one. With none held, a failed read is a
 * 503 for a minute, never a 404 and never an empty list. `canonical`: the page it is a copy of; `isIndexed`: search
 * engines may keep the address itself, a sitemap's alone.
 */
export async function findingsTextResponse({
  make,
  type,
  canonical,
  isIndexed = false,
}: {
  make: () => Promise<string>;
  type: string;
  canonical?: string;
  isIndexed?: boolean;
}): Promise<Response> {
  let text: string;
  try {
    text = await make();
  } catch (error) {
    console.error('Findings: a list or a copy was not read:', error instanceof Error ? error.name : 'unknown');
    return new Response('This cannot be read right now. Try again in a minute.\n', {
      status: 503,
      headers: { ...PLAIN, 'Retry-After': '60' },
    });
  }
  return new Response(text, {
    headers: {
      'Content-Type': `${type}; charset=utf-8`,
      'Cache-Control': SHARED_HOUR,
      'X-Content-Type-Options': 'nosniff',
      ...(isIndexed ? {} : { 'X-Robots-Tag': 'noindex' }),
      ...(canonical ? { Link: `<${absoluteUrl(canonical)}>; rel="canonical"` } : {}),
    },
  });
}

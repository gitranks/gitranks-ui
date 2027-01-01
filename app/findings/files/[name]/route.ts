import type { NextRequest } from 'next/server';

import { PRIVATE_NO_STORE } from '@/lib/api/respond';
import { findingsPagesOn } from '@/lib/findings/switch';
import { signedFetch } from '@/lib/signed-fetch';

/** A data file's name: the SHA-256 of its bytes. */
const NAME = /^[0-9a-f]{64}\.csv$/;
/** The name a reader saves it under, as the API gives it. */
const SAVED_AS = /^attachment; filename="[a-z0-9-]{1,200}\.csv"$/;

/** An hour in a shared cache, minutes in a browser: a file that is taken away must be gone soon. */
const PUBLIC = 'public, max-age=300, s-maxage=3600';
const READ_TIMEOUT_MS = 10_000;
/** Far more than a page's numbers. A longer answer is a fault. */
const MAX_BYTES = 1_000_000;

const HEADERS = {
  'Cache-Control': PRIVATE_NO_STORE,
  'Content-Security-Policy': "default-src 'none'",
  'Referrer-Policy': 'no-referrer',
  'X-Robots-Tag': 'noindex',
  'X-Content-Type-Options': 'nosniff',
};

const answer = (status: number, headers: Record<string, string> = {}) =>
  new Response(null, { status, headers: { ...HEADERS, ...headers } });

/**
 * `/findings/files/<sha256>.csv`: the numbers of a findings page as a file, its bytes passed on as they are. A draft's
 * is answered too, to whoever knows its address, and kept by no cache. A failed read is a 503, never a 404: a slow
 * second must not say that a file is gone.
 */
export async function GET(req: NextRequest, { params }: RouteContext<'/findings/files/[name]'>) {
  const { name } = await params;
  if (!findingsPagesOn() || !NAME.test(name)) return answer(404);

  // One address for one file: a query would be a second copy in a shared cache.
  const path = `/findings/files/${name}`;
  const { pathname, search } = new URL(req.url);
  if (pathname !== path || search) return answer(308, { Location: path });

  try {
    const response = await signedFetch(`/content/pages/files/${name}`, {
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(READ_TIMEOUT_MS),
    });
    if (response.status === 404) return answer(404);
    if (!response.ok) throw new Error(`the API answered ${response.status}`);
    // Read whole before the first byte is sent: a read cut short must never be kept as the file.
    const bytes = await response.arrayBuffer();
    if (bytes.byteLength > MAX_BYTES) throw new Error(`more than ${MAX_BYTES} bytes`);
    const savedAs = response.headers.get('content-disposition') ?? '';
    return new Response(bytes, {
      headers: {
        ...HEADERS,
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': SAVED_AS.test(savedAs) ? savedAs : 'attachment',
        ...(response.headers.get('x-content-state') === 'public' ? { 'Cache-Control': PUBLIC } : {}),
      },
    });
  } catch (error) {
    console.error('Error reading a data file of a findings page:', error);
    return answer(503, { 'Retry-After': '60' });
  }
}

import type { NextRequest } from 'next/server';

import { PRIVATE_NO_STORE } from '@/lib/api/respond';
import { signedFetch } from '@/lib/signed-fetch';

/** A stored picture's name: the SHA-256 of its bytes, and an ending that says their type. */
const NAME = /^[0-9a-f]{64}\.(png|jpg|pdf)$/;
const TYPES: Readonly<Record<string, string>> = { png: 'image/png', jpg: 'image/jpeg', pdf: 'application/pdf' };

/** An hour in a shared cache, minutes in a browser: a picture that is taken down must be gone soon. */
const PUBLIC = 'public, max-age=300, s-maxage=3600';
const READ_TIMEOUT_MS = 10_000;

/** The headers of every answer. Kept by no cache unless the answer says otherwise. */
const HEADERS = {
  'Cache-Control': PRIVATE_NO_STORE,
  'X-Robots-Tag': 'noindex',
  'X-Content-Type-Options': 'nosniff',
};

const answer = (status: number, headers: Record<string, string> = {}) =>
  new Response(null, { status, headers: { ...HEADERS, ...headers } });

/** The picture's bytes and whether it is public; `'none'` when there is no such picture. Throws when the read fails. */
async function readPicture(name: string, type: string) {
  const response = await signedFetch(`/content/images/file/${name}`, {
    cache: 'no-store',
    signal: AbortSignal.timeout(READ_TIMEOUT_MS),
  });
  if (response.status === 404) return 'none';
  if (!response.ok) throw new Error(`the API answered ${response.status}`);
  if (response.headers.get('content-type')?.split(';')[0].trim() !== type) throw new Error('another type');
  // Read whole before the first byte is sent: a read cut short must never be kept as the picture.
  return { bytes: await response.arrayBuffer(), isPublic: response.headers.get('x-content-state') === 'public' };
}

/**
 * `/pictures/<sha256>.<png|jpg|pdf>`: a stored picture by its hash, its bytes passed on as they are. One that is not
 * public yet is answered too, to whoever knows its address, and never kept by a cache. A failed read is a 503, never a
 * 404: a reader must not take a slow second for a picture that is gone.
 */
export async function GET(req: NextRequest, { params }: RouteContext<'/pictures/[name]'>) {
  const { name } = await params;
  const type = TYPES[NAME.exec(name)?.[1] ?? ''];
  if (!type) return answer(404);

  // One address for one picture: any other spelling or a query would be a second copy in a shared cache.
  const path = `/pictures/${name}`;
  const { pathname, search } = new URL(req.url);
  if (pathname !== path || search) return answer(308, { Location: path });

  try {
    const picture = await readPicture(name, type);
    if (picture === 'none') return answer(404);
    const headers = { ...HEADERS, 'Content-Type': type, ...(picture.isPublic ? { 'Cache-Control': PUBLIC } : {}) };
    return new Response(picture.bytes, { headers });
  } catch (error) {
    console.error('Error reading a stored picture:', error);
    return answer(503);
  }
}

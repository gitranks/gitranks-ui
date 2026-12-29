import type { NextRequest } from 'next/server';

import { PRIVATE_NO_STORE } from '@/lib/api/respond';
import { signedFetch } from '@/lib/signed-fetch';

/** A stored picture's name: the SHA-256 of its bytes, and an ending that says their type. */
const NAME = /^[0-9a-f]{64}\.(png|jpg|pdf)$/;
const TYPES: Readonly<Record<string, string>> = { png: 'image/png', jpg: 'image/jpeg', pdf: 'application/pdf' };

/** An hour in a shared cache, minutes in a browser: a picture that is taken down must be gone soon. */
const PUBLIC = 'public, max-age=300, s-maxage=3600';
const READ_TIMEOUT_MS = 10_000;
/** Twice the largest file there can be. A longer answer is a fault, and is not held in memory. */
const MAX_BYTES = 16_000_000;

/** The headers of every answer. Nothing in it may run; kept by no cache unless the answer says otherwise. */
const HEADERS = {
  'Cache-Control': PRIVATE_NO_STORE,
  'Content-Security-Policy': "default-src 'none'",
  'X-Robots-Tag': 'noindex',
  'X-Content-Type-Options': 'nosniff',
};

const answer = (status: number, headers: Record<string, string> = {}) =>
  new Response(null, { status, headers: { ...HEADERS, ...headers } });

/** The whole body; throws, and reads no further, once it is over `MAX_BYTES`. */
async function readWhole(response: Response): Promise<Uint8Array<ArrayBuffer>> {
  const tooLong = () => new Error(`more than ${MAX_BYTES} bytes`);
  if (Number(response.headers.get('content-length')) > MAX_BYTES) {
    await response.body?.cancel();
    throw tooLong();
  }
  const chunks: Uint8Array[] = [];
  let length = 0;
  // Leaving the loop by an error cancels the rest of the body.
  for await (const chunk of response.body ?? []) {
    length += chunk.byteLength;
    if (length > MAX_BYTES) throw tooLong();
    chunks.push(chunk);
  }
  const bytes = new Uint8Array(length);
  let at = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, at);
    at += chunk.byteLength;
  }
  return bytes;
}

/** Whether the reader's `If-None-Match` names this copy, also as a cache on the way may have weakened it. */
const holdsCopy = (req: NextRequest, etag: string): boolean =>
  (req.headers.get('if-none-match') ?? '')
    .split(',')
    .map((one) => one.trim().replace(/^W\//, ''))
    .some((one) => one === etag || one === '*');

/** The picture's bytes and whether it is public; `'none'` when there is no such picture. Throws when the read fails. */
async function readPicture(name: string, type: string) {
  const response = await signedFetch(`/content/images/file/${name}`, {
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(READ_TIMEOUT_MS),
  });
  if (response.status === 404) return 'none';
  if (!response.ok) throw new Error(`the API answered ${response.status}`);
  if (response.headers.get('content-type')?.split(';')[0].trim() !== type) throw new Error('another type');
  // Read whole before the first byte is sent: a read cut short must never be kept as the picture.
  return { bytes: await readWhole(response), isPublic: response.headers.get('x-content-state') === 'public' };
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
    const { bytes, isPublic } = picture;
    // No `Content-Length`: Next drops it from a route's answer and sends the body in chunks.
    const headers = { ...HEADERS, 'Content-Type': type };
    if (!isPublic) return new Response(bytes, { headers });
    // Its name is the hash of its bytes. Asked only now that the picture is known to be there still.
    const etag = `"${name.split('.')[0]}"`;
    const kept = { 'Cache-Control': PUBLIC, ETag: etag };
    if (holdsCopy(req, etag)) return answer(304, kept);
    return new Response(bytes, { headers: { ...headers, ...kept } });
  } catch (error) {
    console.error('Error reading a stored picture:', error);
    return answer(503);
  }
}

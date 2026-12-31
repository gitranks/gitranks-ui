import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const signedFetch = vi.hoisted(() => vi.fn<(path: string, init: RequestInit) => Promise<Response>>());
vi.mock('@/lib/signed-fetch', () => ({ signedFetch }));

const { GET } = await import('./route');

const SHA = 'ab'.repeat(32);
const NAME = `${SHA}.png`;
const BYTES = new Uint8Array([137, 80, 78, 71]);

const get = (name = NAME, address = `/pictures/${name}`, headers: Record<string, string> = {}) =>
  GET(new NextRequest(`https://gitranks.com${address}`, { headers }), { params: Promise.resolve({ name }) });
const getAgain = (ifNoneMatch: string) => get(NAME, undefined, { 'If-None-Match': ifNoneMatch });
const stored = (headers: Record<string, string> = {}, body: BodyInit = BYTES) =>
  new Response(body, { headers: { 'Content-Type': 'image/png', 'X-Content-State': 'public', ...headers } });

/** Every answer but a public picture's: kept by nobody, listed nowhere. */
const expectUnkept = (response: Response, status: number) => {
  expect(response.headers.get('content-security-policy')).toBe("default-src 'none'");
  expect(response.headers.get('etag')).toBeNull();
  expect(response.status).toBe(status);
  expect(response.headers.get('cache-control')).toBe('private, no-store');
  expect(response.headers.get('x-robots-tag')).toBe('noindex');
};

beforeEach(() => {
  signedFetch.mockReset().mockImplementation(async () => stored());
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

describe('/pictures/[name]', () => {
  it('passes a public picture on, an hour in a shared cache and five minutes in a browser', async () => {
    const response = await get();
    expect(response.status).toBe(200);
    expect(new Uint8Array(await response.arrayBuffer())).toEqual(BYTES);
    expect(Object.fromEntries(response.headers)).toEqual({
      'cache-control': 'public, max-age=300, s-maxage=3600',
      'content-security-policy': "default-src 'none'",
      'content-type': 'image/png',
      etag: `"${SHA}"`,
      'x-content-type-options': 'nosniff',
      'x-robots-tag': 'noindex',
    });
    expect(signedFetch).toHaveBeenCalledExactlyOnceWith(
      `/content/images/file/${NAME}`,
      expect.objectContaining({ cache: 'no-store', redirect: 'error', signal: expect.any(AbortSignal) }),
    );
  });

  it.each([
    ['jpg', 'image/jpeg'],
    ['pdf', 'application/pdf'],
  ])('passes the type of a .%s on', async (ending, type) => {
    signedFetch.mockResolvedValueOnce(stored({ 'Content-Type': type }));
    expect((await get(`${SHA}.${ending}`)).headers.get('content-type')).toBe(type);
  });

  it.each(['draft', 'Public', ''])('sends one whose state is "%s" and lets nothing keep it', async (state) => {
    signedFetch.mockResolvedValueOnce(stored({ 'X-Content-State': state }));
    const response = await get();
    expectUnkept(response, 200);
    expect(new Uint8Array(await response.arrayBuffer())).toEqual(BYTES);
  });

  it.each([`"${SHA}"`, `W/"${SHA}"`, `"other", "${SHA}"`, '*'])(
    'is a 304 for a reader who has it: %s',
    async (kept) => {
      const response = await getAgain(kept);
      expect(response.status).toBe(304);
      expect(await response.text()).toBe('');
      expect(response.headers.get('etag')).toBe(`"${SHA}"`);
      expect(response.headers.get('cache-control')).toBe('public, max-age=300, s-maxage=3600');
    },
  );

  it('is sent again to a reader who has another one, and is a 404 for one who has it once it is gone', async () => {
    expect((await getAgain('"other"')).status).toBe(200);
    signedFetch.mockResolvedValueOnce(stored({ 'X-Content-State': 'draft' }));
    expectUnkept(await getAgain(`"${SHA}"`), 200);
    signedFetch.mockResolvedValueOnce(new Response(null, { status: 404 }));
    expectUnkept(await getAgain(`"${SHA}"`), 404);
  });

  it('is a 503 for an answer over the size limit, and reads no further', async () => {
    signedFetch.mockResolvedValueOnce(stored({ 'Content-Length': '16000001' }));
    expectUnkept(await get(), 503);

    const chunk = new Uint8Array(1_000_000);
    let sent = 0;
    const endless = new ReadableStream({
      pull: (stream) => {
        sent += 1;
        stream.enqueue(chunk);
      },
    });
    signedFetch.mockResolvedValueOnce(stored({}, endless));
    expectUnkept(await get(), 503);
    expect(sent).toBeLessThan(20);
  });

  it('is a 404 for a picture that is not there', async () => {
    signedFetch.mockResolvedValueOnce(new Response('Not found', { status: 404 }));
    expectUnkept(await get(), 404);
  });

  it.each([SHA, `${SHA.toUpperCase()}.png`, `${SHA}.svg`, `${SHA}.png.png`, `x${SHA}.png`, `../${NAME}`, `${NAME}\n`])(
    'is a 404 for the name %j, with nothing asked',
    async (name) => {
      expectUnkept(await get(name, '/pictures/x'), 404);
      expect(signedFetch).not.toHaveBeenCalled();
    },
  );

  it.each([`/pictures/${NAME}?v=2`, `/pictures/${NAME}/`, `/pictures/${SHA}%2Epng`])(
    'sends %s to the bare address, with nothing asked',
    async (address) => {
      const response = await get(NAME, address);
      expectUnkept(response, 308);
      expect(response.headers.get('location')).toBe(`/pictures/${NAME}`);
      expect(signedFetch).not.toHaveBeenCalled();
    },
  );

  it.each([
    ['cannot be reached', () => Promise.reject(new TypeError('fetch failed'))],
    ['times out', () => Promise.reject(new DOMException('late', 'TimeoutError'))],
    ['fails', async () => new Response('x', { status: 500 })],
    ['refuses the call', async () => new Response('x', { status: 401 })],
    ['sends another type', async () => stored({ 'Content-Type': 'text/html' })],
    [
      'stops in the middle',
      async () => stored({}, new ReadableStream({ pull: (stream) => stream.error(new Error('cut')) })),
    ],
  ])('is a 503 and never a 404 when the API %s', async (_name, answer) => {
    signedFetch.mockImplementationOnce(answer);
    expectUnkept(await get(), 503);
  });
});

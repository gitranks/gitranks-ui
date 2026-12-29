import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const signedFetch = vi.hoisted(() => vi.fn<(path: string, init: RequestInit) => Promise<Response>>());
vi.mock('@/lib/signed-fetch', () => ({ signedFetch }));

const { GET } = await import('./route');

const SHA = 'ab'.repeat(32);
const NAME = `${SHA}.png`;
const BYTES = new Uint8Array([137, 80, 78, 71]);

const get = (name = NAME, address = `/pictures/${name}`) =>
  GET(new NextRequest(`https://gitranks.com${address}`), { params: Promise.resolve({ name }) });
const stored = (headers: Record<string, string> = {}, body: BodyInit = BYTES) =>
  new Response(body, { headers: { 'Content-Type': 'image/png', 'X-Content-State': 'public', ...headers } });

/** Every answer but a public picture's: kept by nobody, listed nowhere. */
const expectUnkept = (response: Response, status: number) => {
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
      'content-type': 'image/png',
      'x-content-type-options': 'nosniff',
      'x-robots-tag': 'noindex',
    });
    expect(signedFetch).toHaveBeenCalledExactlyOnceWith(
      `/content/images/file/${NAME}`,
      expect.objectContaining({ cache: 'no-store', signal: expect.any(AbortSignal) }),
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

  it.each([`/pictures/${NAME}?v=2`, `/pictures/${NAME}/`, `/pictures/${SHA}%2Epng`, `/%70ictures/${NAME}`])(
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

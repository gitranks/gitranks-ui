import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
const signedFetch = vi.hoisted(() => vi.fn<(path: string, init: RequestInit) => Promise<Response>>());
vi.mock('@/lib/signed-fetch', () => ({ signedFetch }));

const { GET } = await import('./route');

const NAME = `${'ab'.repeat(32)}.csv`;
const BODY = 'subject,value\nGermany,3960000\n';
const SAVED_AS = 'attachment; filename="followers-germany.csv"';

const get = (name = NAME, address = `/findings/files/${name}`) =>
  GET(new NextRequest(`https://gitranks.com${address}`), { params: Promise.resolve({ name }) });
const stored = (headers: Record<string, string> = {}, body = BODY) =>
  new Response(body, { headers: { 'X-Content-State': 'public', 'Content-Disposition': SAVED_AS, ...headers } });

const expectUnkept = (response: Response, status: number) => {
  expect(response.status).toBe(status);
  expect(response.headers.get('cache-control')).toBe('private, no-store');
  expect(response.headers.get('x-robots-tag')).toBe('noindex');
};

beforeEach(() => {
  vi.stubEnv('FINDINGS_PAGES', 'pages');
  signedFetch.mockReset().mockImplementation(async () => stored());
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});
afterEach(() => vi.unstubAllEnvs());

describe('/findings/files/[name]', () => {
  it('is a 404 once the API holds no such file, which nobody keeps', async () => {
    signedFetch.mockResolvedValueOnce(new Response(null, { status: 404 }));
    expectUnkept(await get(), 404);
  });

  it.each([
    ['refuses', async () => new Response(null, { status: 500 })],
    ['does not answer', async () => Promise.reject(new Error('timeout'))],
    ['answers more than a file can hold', async () => stored({}, 'x'.repeat(1_000_001))],
  ])('is a 503, never a 404, when the API %s', async (_, answer) => {
    signedFetch.mockImplementationOnce(answer);
    const response = await get();
    expectUnkept(response, 503);
    expect(response.headers.get('retry-after')).toBe('60');
  });

  it.each(['draft', 'Public', ''])('lets nobody keep a file whose state is "%s"', async (state) => {
    signedFetch.mockResolvedValueOnce(stored({ 'X-Content-State': state }));
    const response = await get();
    expectUnkept(response, 200);
    expect(await response.text()).toBe(BODY);
  });

  it("passes a public page's file on, to be saved, an hour in a shared cache", async () => {
    const response = await get();
    expect(await response.text()).toBe(BODY);
    expect(Object.fromEntries(response.headers)).toEqual({
      'cache-control': 'public, max-age=300, s-maxage=3600',
      'content-disposition': SAVED_AS,
      'content-security-policy': "default-src 'none'",
      'content-type': 'text/csv; charset=utf-8',
      'referrer-policy': 'no-referrer',
      'x-content-type-options': 'nosniff',
      'x-robots-tag': 'noindex',
    });
  });

  it('is saved under no name but one of plain characters', async () => {
    signedFetch.mockResolvedValueOnce(stored({ 'Content-Disposition': 'inline; filename="a.html"' }));
    expect((await get()).headers.get('content-disposition')).toBe('attachment');
  });

  it('asks nothing while the pages are off, or for a name that is no hash', async () => {
    expectUnkept(await get('x.csv'), 404);
    vi.stubEnv('FINDINGS_PAGES', '');
    expectUnkept(await get(), 404);
    expect(signedFetch).not.toHaveBeenCalled();
  });

  it('has one address: a query leads to it', async () => {
    const response = await get(NAME, `/findings/files/${NAME}?a=1`);
    expectUnkept(response, 308);
    expect(response.headers.get('location')).toBe(`/findings/files/${NAME}`);
  });
});

import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
const signedFetch = vi.hoisted(() => vi.fn(async (..._args: unknown[]) => new Response(null, { status: 201 })));
vi.mock('@/lib/signed-fetch', () => ({ signedFetch }));

const { POST } = await import('./route');

const LANDED = '2026-12-01T10:00:00.000Z';
const TAB = { tag: 'aB3_x-9Z', landedAt: LANDED };
const COOKIE = `gr_ft=${encodeURIComponent(JSON.stringify({ tag: 'first_01', landedAt: LANDED, strength: 3 }))}; gr_own=1`;

async function sentFor(report: object, headers: Record<string, string> = {}) {
  signedFetch.mockClear();
  const response = await POST(
    new NextRequest('https://gitranks.com/api/contribute/click', {
      method: 'POST',
      headers,
      body: JSON.stringify({ path: '/contribute', ...report }),
    }),
  );
  expect(response.status).toBe(204);
  expect(response.headers.getSetCookie()).toEqual([]);
  return JSON.parse(String((signedFetch.mock.calls[0][1] as RequestInit).body));
}

describe('what first brought the browser, on a connect', () => {
  beforeEach(() => vi.stubEnv('NEXT_PUBLIC_VISIT_REPORTS', 'visits,actions'));
  afterEach(() => vi.unstubAllEnvs());

  it("is the cookie's, before the tab's", async () => {
    const body = await sentFor({ kind: 'connect', touch: TAB }, { cookie: COOKIE, dnt: '1' });
    expect(body).toMatchObject({ kind: 'connect', touch: { tag: 'first_01', landedAt: LANDED }, own: true });
  });

  it("is the tab's under a privacy signal alone", async () => {
    expect((await sentFor({ kind: 'connect', touch: TAB }, { 'sec-gpc': '1' })).touch).toEqual(TAB);
    expect(await sentFor({ kind: 'connect', touch: TAB })).not.toHaveProperty('touch');
  });

  it('is on no other report, and on none with the switch off', async () => {
    expect(await sentFor({ kind: 'click', touch: TAB }, { cookie: COOKIE })).not.toHaveProperty('touch');
    vi.stubEnv('NEXT_PUBLIC_VISIT_REPORTS', 'visits');
    expect(await sentFor({ kind: 'connect', touch: TAB }, { cookie: COOKIE, dnt: '1' })).toEqual({
      kind: 'connect',
      path: '/contribute',
      signedIn: false,
    });
  });
});

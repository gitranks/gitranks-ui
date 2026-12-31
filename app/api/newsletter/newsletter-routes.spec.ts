import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { sessionTokenOf, api } = vi.hoisted(() => ({
  sessionTokenOf: vi.fn(),
  api: { readNewsletter: vi.fn(), subscribeToNewsletter: vi.fn(), unsubscribeFromNewsletter: vi.fn() },
}));
vi.mock('server-only', () => ({}));
vi.mock('@/lib/auth/session-token', () => ({ sessionTokenOf }));
vi.mock('@/lib/newsletter/newsletter-api', () => api);

const { GET: state } = await import('./state/route');
const { POST: subscribe } = await import('./subscribe/route');
const { POST: unsubscribe } = await import('./unsubscribe/route');

const VISITOR = { accountEmailVerified: false, visitorAddress: '203.0.113.7' };
const TOKEN = { githubLogin: 'octocat', email: 'octo@example.com', verifiedEmail: 'octo@example.com' };
const VIEWER = {
  githubLogin: 'octocat',
  accountEmail: 'octo@example.com',
  accountEmailVerified: true,
  visitorAddress: '203.0.113.7',
};

const request = (name: string, body?: unknown, headers: Record<string, string> = {}) =>
  new NextRequest(`https://gitranks.com/api/newsletter/${name}`, {
    method: body === undefined ? 'GET' : 'POST',
    headers: { origin: 'https://gitranks.com', 'cf-connecting-ip': '203.0.113.7', ...headers },
    ...(body === undefined ? {} : { body: typeof body === 'string' ? body : JSON.stringify(body) }),
  });

const TYPED = { source: 'newsletter_page', email: ' reader@example.org ' };

beforeEach(() => {
  vi.stubEnv('NEXT_PUBLIC_URI', 'https://gitranks.com');
  vi.stubEnv('NEXT_PUBLIC_NEWSLETTER', 'all');
  sessionTokenOf.mockReset().mockResolvedValue(null);
  api.readNewsletter.mockReset().mockResolvedValue({ state: 'none', address: 'o•••@example.com' });
  api.subscribeToNewsletter.mockReset().mockResolvedValue('confirm_sent');
  api.unsubscribeFromNewsletter.mockReset().mockResolvedValue('unsubscribed');
});
afterEach(() => vi.unstubAllEnvs());

const nothingAsked = () => {
  for (const call of Object.values(api)) expect(call).not.toHaveBeenCalled();
};

describe('the weekly email’s routes', () => {
  it('are not there while the email is not offered', async () => {
    for (const value of ['', 'off', 'everyone']) {
      vi.stubEnv('NEXT_PUBLIC_NEWSLETTER', value);
      sessionTokenOf.mockResolvedValue(TOKEN);
      expect((await subscribe(request('subscribe', TYPED))).status).toBe(404);
      expect((await unsubscribe(request('unsubscribe', {}))).status).toBe(404);
      expect((await state(request('state'))).status).toBe(404);
    }
    nothingAsked();
  });

  it('refuse a change sent from another site', async () => {
    sessionTokenOf.mockResolvedValue(TOKEN);
    const foreign = { origin: 'https://evil.example' };
    expect((await subscribe(request('subscribe', TYPED, foreign))).status).toBe(403);
    expect((await unsubscribe(request('unsubscribe', {}, foreign))).status).toBe(403);
    nothingAsked();
  });

  it('are never kept by a cache', async () => {
    sessionTokenOf.mockResolvedValue(TOKEN);
    const answers = [
      await subscribe(request('subscribe', TYPED)),
      await unsubscribe(request('unsubscribe', {})),
      await state(request('state')),
    ];
    for (const answer of answers) {
      expect([answer.status, answer.headers.get('Cache-Control')]).toEqual([200, 'private, no-store']);
    }
  });

  it('say to try later when the API does not answer', async () => {
    sessionTokenOf.mockResolvedValue(TOKEN);
    for (const call of Object.values(api)) call.mockResolvedValue(null);
    expect((await subscribe(request('subscribe', TYPED))).status).toBe(503);
    expect((await unsubscribe(request('unsubscribe', {}))).status).toBe(503);
    expect((await state(request('state'))).status).toBe(503);
  });
});

describe('POST /api/newsletter/subscribe', () => {
  it('refuses a body of another shape, and one over the size limit by its stated size, before it is read', async () => {
    const wrong = [
      'not json',
      {},
      { source: 'footer' },
      { source: 'insights', email: 7 },
      { source: 'insights', email: ' ' },
      { source: 'insights', email: `${'a'.repeat(250)}@example.org` },
    ];
    for (const body of wrong) expect((await subscribe(request('subscribe', body))).status).toBe(400);

    const large = request('subscribe', TYPED, { 'content-length': '20000' });
    const read = vi.spyOn(large, 'text');
    expect((await subscribe(large)).status).toBe(400);
    expect(read).not.toHaveBeenCalled();
    expect((await subscribe(request('subscribe', { ...TYPED, touch: 'x'.repeat(20_000) }))).status).toBe(400);
    nothingAsked();
  });

  it('passes a visitor’s typed address and the form it came from', async () => {
    const response = await subscribe(request('subscribe', TYPED));
    expect(await response.json()).toEqual({ state: 'confirm_sent' });
    expect(api.subscribeToNewsletter).toHaveBeenCalledWith(VISITOR, {
      source: 'newsletter_page',
      email: 'reader@example.org',
      touch: undefined,
      own: undefined,
    });
  });

  it('asks a visitor to sign in while the email is for signed-in people', async () => {
    vi.stubEnv('NEXT_PUBLIC_NEWSLETTER', 'signed_in');
    expect((await subscribe(request('subscribe', TYPED))).status).toBe(401);
    nothingAsked();
    sessionTokenOf.mockResolvedValue(TOKEN);
    expect((await subscribe(request('subscribe', { source: 'insights' }))).status).toBe(200);
  });

  it('names the person from the session alone, whatever the body says', async () => {
    sessionTokenOf.mockResolvedValue(TOKEN);
    await subscribe(request('subscribe', { source: 'insights', githubLogin: 'someone-else', own: true }));
    expect(api.subscribeToNewsletter).toHaveBeenCalledWith(VIEWER, {
      source: 'insights',
      email: undefined,
      touch: undefined,
      own: undefined,
    });
  });

  it('takes what brought the visit from the cookie where one may be read, else from the tab', async () => {
    const landedAt = '2026-12-01T00:00:00.000Z';
    const touch = { tag: 'Qw7kLm2P', landedAt };
    const cookie = `gr_ft=${encodeURIComponent(JSON.stringify({ tag: 'Rt5nBv8X', landedAt, strength: 3 }))}; gr_own=1`;
    const sentTouch = async (headers: Record<string, string>) => {
      await subscribe(request('subscribe', { ...TYPED, touch }, headers));
      const [, { touch: kept, own }] = api.subscribeToNewsletter.mock.lastCall ?? [];
      return [kept, own];
    };
    expect(await sentTouch({ cookie, 'cf-ipcountry': 'US' })).toEqual([{ tag: 'Rt5nBv8X', landedAt }, true]);
    expect(await sentTouch({ 'cf-ipcountry': 'US' })).toEqual([touch, undefined]);
    expect(await sentTouch({ 'cf-ipcountry': 'US', 'sec-gpc': '1' })).toEqual([touch, undefined]);
    for (const country of ['DE', 'XX', ''])
      expect(await sentTouch({ cookie, 'cf-ipcountry': country })).toEqual([touch, true]);
  });
});

describe('a visitor who is not signed in', () => {
  it('has no state and nothing to unsubscribe', async () => {
    expect((await state(request('state'))).status).toBe(401);
    expect((await unsubscribe(request('unsubscribe', {}))).status).toBe(401);
    nothingAsked();
  });
});

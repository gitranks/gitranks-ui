import { beforeEach, describe, expect, it, vi } from 'vitest';

const { graphqlDirect } = vi.hoisted(() => ({ graphqlDirect: vi.fn() }));
vi.mock('server-only', () => ({}));
vi.mock('@/lib/graphql/graphql-direct', () => ({ graphqlDirect }));

const { readNewsletter, subscribeToNewsletter, unsubscribeFromNewsletter } = await import('./newsletter-api');

const CALLER = {
  githubLogin: 'octocat',
  accountEmail: 'o@example.com',
  accountEmailVerified: true,
  visitorAddress: 'a',
};

describe('the weekly email’s calls', () => {
  beforeEach(() => graphqlDirect.mockReset());

  it('sign as the person and send the visitor’s address, the form, and the post’s tag alone', async () => {
    graphqlDirect.mockResolvedValue({ newsletterSubscribe: { state: 'CONFIRM_SENT' } });
    const landedAt = '2026-12-01T00:00:00.000Z';
    const touch = { tag: 'Qw7kLm2P', referrerHost: 'x.com', path: '/', landedAt };
    expect(await subscribeToNewsletter(CALLER, { source: 'signup_line', touch, own: true })).toBe('confirm_sent');
    const [, variables, signed] = graphqlDirect.mock.lastCall ?? [];
    expect(variables).toEqual({
      input: { source: 'SIGNUP_LINE', email: undefined, tag: 'Qw7kLm2P', landedAt, own: true, visitorAddress: 'a' },
    });
    expect(signed).toMatchObject({ githubLogin: 'octocat', accountEmail: 'o@example.com', accountEmailVerified: true });
  });

  it('send no time of a visit that no post brought', async () => {
    graphqlDirect.mockResolvedValue({ newsletterSubscribe: { state: 'SUBSCRIBED' } });
    const touch = { referrerHost: 'x.com', landedAt: '2026-12-01T00:00:00.000Z' };
    await subscribeToNewsletter(CALLER, { source: 'insights', touch });
    expect(Object.keys(graphqlDirect.mock.lastCall?.[1].input)).toEqual(['source', 'email', 'own', 'visitorAddress']);
  });

  it('answer in the site’s words', async () => {
    graphqlDirect.mockResolvedValueOnce({ newsletterState: { state: 'PAUSED', address: 'o•••@example.com' } });
    expect(await readNewsletter(CALLER)).toEqual({ state: 'paused', address: 'o•••@example.com' });
    graphqlDirect.mockResolvedValueOnce({ newsletterUnsubscribe: { state: 'UNSUBSCRIBED' } });
    expect(await unsubscribeFromNewsletter(CALLER)).toBe('unsubscribed');
  });

  it('answer null when the API fails, does not know the fields, or answers null', async () => {
    graphqlDirect.mockRejectedValue(new Error('Cannot query field'));
    expect(await readNewsletter(CALLER)).toBeNull();
    expect(await subscribeToNewsletter(CALLER, { source: 'insights' })).toBeNull();
    expect(await unsubscribeFromNewsletter(CALLER)).toBeNull();
    graphqlDirect.mockResolvedValue({ newsletterState: null, newsletterSubscribe: null, newsletterUnsubscribe: null });
    expect(await readNewsletter(CALLER)).toBeNull();
    expect(await subscribeToNewsletter(CALLER, { source: 'insights' })).toBeNull();
    expect(await unsubscribeFromNewsletter(CALLER)).toBeNull();
  });
});

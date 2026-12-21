import { beforeEach, describe, expect, it, vi } from 'vitest';

const { graphqlDirect, auth } = vi.hoisted(() => ({ graphqlDirect: vi.fn(), auth: vi.fn() }));
vi.mock('server-only', () => ({}));
// A server action's cache expiry needs a request; the actions are called here without one.
vi.mock('next/cache', async (load) => ({ ...(await load<typeof import('next/cache')>()), revalidateTag: vi.fn() }));
vi.mock('@/auth', () => ({ auth }));
vi.mock('@/lib/graphql/graphql-direct', () => ({ graphqlDirect }));

const actions = {
  ...(await import('./key-settings.actions')),
};
const { ConnectClaudeKeyDocument, ConnectClaudeKeyWithLimitsDocument } = await import(
  '@/lib/workspace/graphql/overview.generated'
);
const { ContributeFeedComputedAtDocument } = await import('@/lib/workspace/graphql/issues.generated');

describe('connectClaudeKey', () => {
  beforeEach(() => {
    graphqlDirect.mockReset();
    graphqlDirect.mockResolvedValue({
      connectClaudeKey: { result: 'CONNECTED', retryAfterSec: null, credential: null },
    });
    auth.mockReset();
    auth.mockResolvedValue({ user: { githubLogin: 'octocat' }, expires: '2099-01-01' });
  });

  const input = { key: ' sk-ant-x ', plan: 'MAX_5X' as const, renewalDay: 14.6, confirmedLimit: true };

  it('connects from a plan without asking for limits, so an API without them still takes it', async () => {
    await actions.connectClaudeKey(input);

    expect(graphqlDirect).toHaveBeenCalledWith(
      ConnectClaudeKeyDocument,
      { key: 'sk-ant-x', plan: 'MAX_5X', renewalDay: 14, confirmedLimit: true },
      { source: 'client', githubLogin: 'octocat' },
    );
  });

  it('sends the limits the user set, a week or day cap left empty as none, and nothing else', async () => {
    await actions.connectClaudeKey({
      ...input,
      plan: 'CREDITS',
      cycleCapUsd: 50,
      limits: { weekCapUsd: null, dayCapUsd: 10, attemptCapUsd: 5, pace: 'FAST', extra: 1 } as never,
    });

    expect(graphqlDirect).toHaveBeenCalledWith(
      ConnectClaudeKeyWithLimitsDocument,
      {
        key: 'sk-ant-x',
        plan: 'CREDITS',
        renewalDay: 14,
        confirmedLimit: true,
        cycleCapUsd: 50,
        limits: { weekCapUsd: null, dayCapUsd: 10, attemptCapUsd: 5, pace: 'FAST' },
      },
      { source: 'client', githubLogin: 'octocat' },
    );
  });
});

describe('readFeedComputedAt', () => {
  beforeEach(() => {
    graphqlDirect.mockReset();
    auth.mockReset();
    auth.mockResolvedValue({ user: { githubLogin: 'octocat' }, expires: '2099-01-01' });
  });

  it('reads the time alone, never the list, and answers null while hidden or before the first compute', async () => {
    graphqlDirect.mockResolvedValueOnce({ contributeFeedComputedAt: { computedAt: '2026-11-25T09:00:00.000Z' } });
    expect(await actions.readFeedComputedAt()).toEqual({ ok: true, data: '2026-11-25T09:00:00.000Z' });
    expect(graphqlDirect).toHaveBeenCalledWith(ContributeFeedComputedAtDocument, undefined, {
      source: 'client',
      githubLogin: 'octocat',
    });

    graphqlDirect.mockResolvedValueOnce({ contributeFeedComputedAt: { computedAt: null } });
    expect(await actions.readFeedComputedAt()).toEqual({ ok: true, data: null });
    graphqlDirect.mockResolvedValueOnce({ contributeFeedComputedAt: null });
    expect(await actions.readFeedComputedAt()).toEqual({ ok: true, data: null });
  });
});

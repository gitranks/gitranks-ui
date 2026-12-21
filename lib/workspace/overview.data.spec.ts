import { beforeEach, describe, expect, it, vi } from 'vitest';

const { graphqlDirect, auth } = vi.hoisted(() => ({ graphqlDirect: vi.fn(), auth: vi.fn() }));
vi.mock('server-only', () => ({}));
vi.mock('@/auth', () => ({ auth }));
vi.mock('@/lib/graphql/graphql-direct', () => ({ graphqlDirect }));

const { ContributeUnavailableError } = await import('./unavailable');
const { loadContribute } = await import('./overview.data');
const {
  ContributeLimitsDocument,
  ContributeGrantDocument,
  ContributeOnboardingDocument,
  ContributeOverviewDocument,
  ContributeSignsDocument,
} = await import('./contribute.documents');

/** Answers the overview with `overview`, the grant and the pause with nothing. */
const answer = (overview: () => Promise<unknown>) =>
  graphqlDirect.mockImplementation((document) =>
    document === ContributeOverviewDocument
      ? overview()
      : Promise.reject(new Error('[{"message":"Cannot query field"}]')),
  );

describe('loadContribute', () => {
  beforeEach(() => {
    graphqlDirect.mockReset();
    auth.mockReset();
    auth.mockResolvedValue({ user: { githubLogin: 'octocat' }, expires: '2099-01-01' });
  });

  it('is null, a 404, for a visitor without a session and for one Contribute is hidden from', async () => {
    auth.mockResolvedValueOnce(null);
    expect(await loadContribute()).toBeNull();

    answer(async () => ({ contribute: null }));
    expect(await loadContribute()).toBeNull();
    answer(async () => ({ contribute: { previewAllowed: false, contributor: null } }));
    expect(await loadContribute()).toBeNull();
  });

  it('throws on an outage, so the page says to try again rather than not found', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    answer(() => Promise.reject(new Error('GraphQL error! 502: Bad Gateway')));

    await expect(loadContribute()).rejects.toBeInstanceOf(ContributeUnavailableError);
    // Logged with what went wrong, so the page's "did not load" can be traced.
    expect(warn).toHaveBeenCalledWith('Contribute overview read failed: GraphQL error! 502: Bad Gateway');
    warn.mockRestore();
  });

  it('leaves the fields the API does not answer yet undefined', async () => {
    answer(async () => ({ contribute: { previewAllowed: true, contributor: null } }));

    expect(await loadContribute()).toMatchObject({ contributor: null, grant: undefined });
    expect(graphqlDirect.mock.calls.some(([document]) => document === ContributeGrantDocument)).toBe(true);
  });

  it('adds the onboarding stamp when the API answers it', async () => {
    const contributor = { status: 'ACTIVE', login: 'octocat', autopilot: null };
    graphqlDirect.mockImplementation(async (document) => {
      if (document === ContributeOverviewDocument) return { contribute: { previewAllowed: true, contributor } };
      if (document === ContributeOnboardingDocument) {
        return { contribute: { contributor: { onboardedAt: '2026-10-30T09:00:00.000Z', onboardedVia: 'MCP' } } };
      }
      throw new Error('[{"message":"Cannot query field"}]');
    });

    expect(await loadContribute()).toMatchObject({
      contributor: { login: 'octocat', onboardedAt: '2026-10-30T09:00:00.000Z', onboardedVia: 'MCP' },
    });
  });

  it('leaves the onboarding fields out while the API does not answer them', async () => {
    answer(async () => ({ contribute: { previewAllowed: true, contributor: { status: 'ACTIVE', autopilot: null } } }));

    const view = await loadContribute();
    expect(view?.contributor).not.toHaveProperty('onboardedAt');
    expect(view?.contributor).not.toHaveProperty('onboardedVia');
  });

  it('adds the two signs from their own read, and leaves them out (not known) when that read fails', async () => {
    const contributor = { status: 'ACTIVE', login: 'octocat', autopilot: null };
    graphqlDirect.mockImplementation(async (document) => {
      if (document === ContributeOverviewDocument) return { contribute: { previewAllowed: true, contributor } };
      if (document === ContributeOnboardingDocument) {
        return { contribute: { contributor: { onboardedAt: '2026-10-30T09:00:00.000Z', onboardedVia: 'MCP' } } };
      }
      if (document === ContributeSignsDocument) {
        return {
          contribute: { contributor: { contributeOnboardedAt: '2026-11-25T09:00:00.000Z', learnOnboardedAt: null } },
        };
      }
      throw new Error('[{"message":"Cannot query field"}]');
    });
    expect((await loadContribute())?.contributor).toMatchObject({
      onboardedAt: '2026-10-30T09:00:00.000Z',
      contributeOnboardedAt: '2026-11-25T09:00:00.000Z',
      learnOnboardedAt: null,
    });

    graphqlDirect.mockImplementation(async (document) => {
      if (document === ContributeOverviewDocument) return { contribute: { previewAllowed: true, contributor } };
      if (document === ContributeOnboardingDocument) {
        return { contribute: { contributor: { onboardedAt: '2026-10-30T09:00:00.000Z', onboardedVia: 'MCP' } } };
      }
      throw new Error('GraphQL error! 502: Bad Gateway');
    });
    const view = await loadContribute();
    expect(view?.contributor).toMatchObject({ onboardedAt: '2026-10-30T09:00:00.000Z' });
    expect(view?.contributor).not.toHaveProperty('contributeOnboardedAt');
    expect(view?.contributor).not.toHaveProperty('learnOnboardedAt');
  });

  it('adds the limits when the API answers them, and leaves them out when it does not', async () => {
    const contributor = { status: 'ACTIVE', login: 'octocat', autopilot: null };
    const limits = {
      level: 'STANDARD',
      reason: null,
      attemptsAtATime: 3,
      openPrsAtATime: 10,
      claimsPerDay: 10,
    };
    graphqlDirect.mockImplementation(async (document) => {
      if (document === ContributeOverviewDocument) return { contribute: { previewAllowed: true, contributor } };
      if (document === ContributeLimitsDocument) return { contribute: { contributor: { limits } } };
      throw new Error('[{"message":"Cannot query field"}]');
    });
    expect((await loadContribute())?.contributor?.limits).toEqual(limits);

    answer(async () => ({ contribute: { previewAllowed: true, contributor } }));
    expect((await loadContribute())?.contributor).not.toHaveProperty('limits');
  });
});

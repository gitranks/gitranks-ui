import { beforeEach, describe, expect, it, vi } from 'vitest';

const { graphqlDirect, auth } = vi.hoisted(() => ({ graphqlDirect: vi.fn(), auth: vi.fn() }));
vi.mock('server-only', () => ({}));
vi.mock('@/auth', () => ({ auth }));
vi.mock('@/lib/graphql/graphql-direct', () => ({ graphqlDirect }));

const { loadContributeEmailSettings, loadContributeSet, loadProviderInterests } = await import('./settings.data');
const { ContributeEmailSettingsDocument } = await import('./graphql/settings.generated');
const { ContributeProviderInterestsDocument } = await import('./graphql/settings.generated');

describe('loadProviderInterests', () => {
  beforeEach(() => {
    graphqlDirect.mockReset();
    auth.mockReset();
    auth.mockResolvedValue({ user: { githubLogin: 'octocat' }, expires: '2099-01-01' });
  });

  it("reads the user's list in an operation of its own, as the user", async () => {
    graphqlDirect.mockResolvedValue({ contribute: { providerInterests: ['COPILOT', 'XAI'] } });

    expect(await loadProviderInterests()).toEqual(['COPILOT', 'XAI']);
    expect(graphqlDirect).toHaveBeenCalledWith(ContributeProviderInterestsDocument, undefined, {
      source: 'ssr',
      githubLogin: 'octocat',
    });
  });

  it('is empty when the API does not answer it, answers nothing, or there is no session', async () => {
    graphqlDirect.mockRejectedValueOnce(new Error('[{"message":"Cannot query field \\"providerInterests\\""}]'));
    expect(await loadProviderInterests()).toEqual([]);
    graphqlDirect.mockResolvedValueOnce({ contribute: null });
    expect(await loadProviderInterests()).toEqual([]);
    graphqlDirect.mockResolvedValueOnce({ contribute: { providerInterests: null } });
    expect(await loadProviderInterests()).toEqual([]);

    auth.mockResolvedValueOnce(null);
    expect(await loadProviderInterests()).toEqual([]);
    expect(graphqlDirect).toHaveBeenCalledTimes(3);
  });
});

describe('what the user works on', () => {
  beforeEach(() => {
    graphqlDirect.mockReset();
    auth.mockReset();
  });

  it('is not even asked when signed out', async () => {
    auth.mockResolvedValue(null);
    expect(await loadContributeSet()).toBeNull();
    expect(graphqlDirect).not.toHaveBeenCalled();
  });

  it('is read as the signed-in user, whoever they are; null when hidden, undefined when not answered', async () => {
    auth.mockResolvedValue({ user: { githubLogin: 'octocat' }, expires: '2099-01-01' });
    graphqlDirect.mockResolvedValueOnce({ contributeSet: { mode: 'STACK' } });
    expect(await loadContributeSet()).toEqual({ mode: 'STACK' });
    expect(graphqlDirect.mock.calls[0][2]).toEqual({ source: 'ssr', githubLogin: 'octocat' });

    graphqlDirect.mockResolvedValueOnce({ contributeSet: null });
    expect(await loadContributeSet()).toBeNull();
    graphqlDirect.mockRejectedValueOnce(new Error('GraphQL error! 502'));
    expect(await loadContributeSet()).toBeUndefined();
  });
});

describe('the Email rows', () => {
  beforeEach(() => {
    graphqlDirect.mockReset();
    auth.mockReset();
  });

  it('are not even asked for when signed out', async () => {
    auth.mockResolvedValue(null);
    expect(await loadContributeEmailSettings()).toBeNull();
    expect(graphqlDirect).not.toHaveBeenCalled();
  });

  it('are read as the signed-in user: null when hidden, undefined when the read failed', async () => {
    auth.mockResolvedValue({ user: { githubLogin: 'octocat' }, expires: '2099-01-01' });
    const settings = { to: 'o•••@example.com', needsYou: 'ONCE_A_DAY', ended: true, timeZone: 'Europe/Warsaw' };
    graphqlDirect.mockResolvedValueOnce({ contributeEmailSettings: settings });
    expect(await loadContributeEmailSettings()).toEqual(settings);
    expect(graphqlDirect.mock.calls[0][0]).toBe(ContributeEmailSettingsDocument);
    expect(graphqlDirect.mock.calls[0][2]).toEqual({ source: 'ssr', githubLogin: 'octocat' });

    graphqlDirect.mockResolvedValueOnce({ contributeEmailSettings: null });
    expect(await loadContributeEmailSettings()).toBeNull();
    graphqlDirect.mockRejectedValueOnce(new Error('GraphQL error! 502'));
    expect(await loadContributeEmailSettings()).toBeUndefined();
  });
});

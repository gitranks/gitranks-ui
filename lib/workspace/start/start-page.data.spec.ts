import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
const { graphqlDirect } = vi.hoisted(() => ({ graphqlDirect: vi.fn() }));
vi.mock('@/lib/graphql/graphql-direct', () => ({ graphqlDirect }));
const contribute = vi.hoisted(() => ({
  viewerLogin: vi.fn(async (): Promise<string | null> => 'octocat'),
  loadOwnAgent: vi.fn(async (): Promise<unknown> => undefined),
  ContributeUnavailableError: class ContributeUnavailableError extends Error {},
}));
vi.mock('@/lib/workspace/agent/agent.data', () => contribute);
vi.mock('@/lib/workspace/unavailable', () => contribute);
vi.mock('@/lib/auth/viewer', () => ({ viewerLogin: contribute.viewerLogin }));
vi.mock('@/lib/workspace/mcp/mcp-sign-in', () => ({ contributeMcpSignIn: vi.fn(async () => true) }));

const { loadStartPageView, startPageAttemptOf, startPageOnboarded, startPageViewOf } = await import(
  './start-page.data'
);
const { fixAttemptOf, startViews } = await import('./__fixtures__/start-page');
const { mcpToken } = await import('@/lib/workspace/__fixtures__/contribute-views');
const { print } = await import('graphql');

const READER = { source: 'ssr' as const, githubLogin: 'octocat' };
const REPO = 'driftwood-js/driftwood';
const asked = () => graphqlDirect.mock.calls.map(([document]) => /query (\w+)/.exec(print(document))?.[1]);
const schemaError = () =>
  new Error(JSON.stringify([{ message: 'Cannot query field "startPageIssue" on type "Query".' }]));
const NO_LIMITS = { openPrs: null, attempts: null };

/** Answers each read by its operation's name. */
const answer = (answers: Record<string, unknown>) =>
  graphqlDirect.mockImplementation(async (document) => {
    const name = /query (\w+)/.exec(print(document))?.[1] ?? '';
    const value = answers[name];
    if (value instanceof Error) throw value;
    return value;
  });

describe("the Start page's reads", () => {
  beforeEach(() => {
    graphqlDirect.mockReset();
  });

  it('asks the issue as the viewer, and nothing more without a refusal that needs it', async () => {
    graphqlDirect.mockResolvedValueOnce({ startPageIssue: startViews.open.start });
    expect(await startPageViewOf(READER, REPO, 934)).toEqual({ ok: true, data: startViews.open });
    expect(asked()).toEqual(['StartPageIssue']);
    expect(graphqlDirect.mock.calls[0].slice(1)).toEqual([{ repo: REPO, number: 934 }, READER]);
  });

  it("takes the repo and the number from the page's address when the answer leaves them out", async () => {
    graphqlDirect.mockResolvedValueOnce({ startPageIssue: { ...startViews.open.start, repo: null, number: null } });
    expect(await startPageViewOf(READER, REPO, 934)).toMatchObject({
      ok: true,
      data: { start: { repo: REPO, number: 934 } },
    });
  });

  it('reads the limits for LIMIT_REACHED alone: what holds, and what the open pull request limit counts', async () => {
    const contributor = (patch: Record<string, unknown> = {}) => ({
      contribute: {
        contributor: {
          settings: { attemptsAtATime: 3, openPrsAtATime: 5 },
          limits: {
            level: 'STANDARD',
            reason: null,
            attemptsAtATime: 10,
            openPrsAtATime: 10,
            openPrsEffective: 4,
            openPrsOverride: null,
            claimsPerDay: 10,
          },
          scheduleCounts: { prBound: 4 },
          ...patch,
        },
      },
    });
    answer({ StartPageIssue: { startPageIssue: startViews.limitPrs.start }, StartPageLimits: contributor() });
    expect(await startPageViewOf(READER, REPO, 934)).toMatchObject({
      data: { limits: { openPrs: { count: 4, limit: 4, ownGoesOn: true }, attempts: 3 } },
    });
    expect(asked()).toEqual(['StartPageIssue', 'StartPageLimits']);

    // A limit set for the account holds over the open pull request setting.
    graphqlDirect.mockReset();
    answer({
      StartPageIssue: { startPageIssue: startViews.limitAttempts.start },
      StartPageLimits: contributor({
        limits: {
          level: 'STANDARD',
          reason: null,
          attemptsAtATime: 10,
          openPrsAtATime: 10,
          openPrsEffective: 2,
          openPrsOverride: 2,
          claimsPerDay: 10,
        },
        scheduleCounts: null,
      }),
    });
    expect(await startPageViewOf(READER, REPO, 934)).toMatchObject({
      data: { limits: { openPrs: { count: 2, limit: 2, ownGoesOn: false }, attempts: 3 } },
    });

    graphqlDirect.mockReset();
    answer({ StartPageIssue: { startPageIssue: startViews.limitPrs.start }, StartPageLimits: new Error('down') });
    expect(await startPageViewOf(READER, REPO, 934)).toMatchObject({ data: { limits: NO_LIMITS } });

    graphqlDirect.mockReset();
    answer({ StartPageIssue: { startPageIssue: startViews.taken.start } });
    expect(await startPageViewOf(READER, REPO, 934)).toMatchObject({ data: { limits: NO_LIMITS } });
    expect(asked()).toEqual(['StartPageIssue']);
  });

  it('asks nothing again for an answer read already, and passes on its error', async () => {
    expect(await startPageViewOf(READER, REPO, 934, { ok: true, data: startViews.open.start })).toEqual({
      ok: true,
      data: startViews.open,
    });
    expect(await startPageViewOf(READER, REPO, 934, { ok: false, error: 'NOT_FOUND' })).toEqual({
      ok: false,
      error: 'NOT_FOUND',
    });
    expect(graphqlDirect).not.toHaveBeenCalled();
  });

  it('answers a failed ask with its error', async () => {
    graphqlDirect.mockRejectedValueOnce(schemaError());
    expect(await startPageViewOf(READER, REPO, 934)).toEqual({ ok: false, error: 'NOT_AVAILABLE_YET' });
    graphqlDirect.mockRejectedValueOnce(new Error('down'));
    expect(await startPageAttemptOf(READER, REPO, 934)).toEqual({ ok: false, error: 'FAILED' });
  });

  it("answers the viewer's live attempt, any mode, or null", async () => {
    graphqlDirect.mockResolvedValueOnce({ startPageAttempt: fixAttemptOf('RUNNING') });
    expect(await startPageAttemptOf(READER, REPO, 934)).toEqual({ ok: true, data: fixAttemptOf('RUNNING') });
    expect(asked()).toEqual(['StartPageAttempt']);
    graphqlDirect.mockResolvedValueOnce({ startPageAttempt: null });
    expect(await startPageAttemptOf(READER, REPO, 934)).toEqual({ ok: true, data: null });
  });

  it('takes a viewer as onboarded unless the API says they are not', async () => {
    graphqlDirect.mockResolvedValueOnce({ contribute: { contributor: { onboardedAt: null, onboardedVia: null } } });
    expect(await startPageOnboarded(READER)).toBe(false);
    graphqlDirect.mockResolvedValueOnce({
      contribute: { contributor: { onboardedAt: '2026-10-01T00:00:00.000Z', onboardedVia: 'MCP' } },
    });
    expect(await startPageOnboarded(READER)).toBe(true);
    graphqlDirect.mockRejectedValueOnce(new Error('down'));
    expect(await startPageOnboarded(READER)).toBe(true);
  });
});

describe("the Start page's load", () => {
  beforeEach(() => {
    graphqlDirect.mockReset();
    contribute.viewerLogin.mockResolvedValue('octocat');
    contribute.loadOwnAgent.mockResolvedValue({ paths: { hosted: false, mcp: true }, tokens: [mcpToken()] });
  });
  const ref = { repo: REPO, issue: 934 };
  const onboarded = { contribute: { contributor: { onboardedAt: '2026-10-01T00:00:00.000Z', onboardedVia: 'MCP' } } };

  it('reads the view: the issue and the agent', async () => {
    answer({ StartPageIssue: { startPageIssue: startViews.open.start }, ContributeOnboarding: onboarded });
    const fix = await loadStartPageView(ref);
    expect(fix).toMatchObject({
      kind: 'view',
      view: { issue: startViews.open, agent: { onboarded: true, signIn: true } },
    });
    expect(asked()).toEqual(['StartPageIssue', 'ContributeOnboarding']);
  });

  it("moves on to the viewer's own attempt, a lesson begun before too", async () => {
    answer({ StartPageIssue: { startPageIssue: startViews.yoursFix.start }, ContributeOnboarding: onboarded });
    expect(await loadStartPageView(ref)).toEqual({
      kind: 'claimed',
      href: '/my/pull-requests/driftwood-js/driftwood/934',
    });
    answer({ StartPageIssue: { startPageIssue: startViews.yoursLesson.start }, ContributeOnboarding: onboarded });
    expect(await loadStartPageView(ref)).toEqual({
      kind: 'claimed',
      href: '/my/pull-requests/driftwood-js/driftwood/934',
    });
  });

  it('is no page signed out or closed, an unavailable issue for one it would not take, and throws on an outage', async () => {
    contribute.viewerLogin.mockResolvedValueOnce(null);
    expect(await loadStartPageView(ref)).toEqual({ kind: 'not-found' });

    answer({
      StartPageIssue: new Error(JSON.stringify([{ message: 'Not found', extensions: { code: 'NOT_FOUND' } }])),
      ContributeOnboarding: onboarded,
    });
    expect(await loadStartPageView(ref)).toEqual({ kind: 'not-found' });

    answer({
      StartPageIssue: new Error(JSON.stringify([{ message: 'Bad', extensions: { code: 'BAD_USER_INPUT' } }])),
      ContributeOnboarding: onboarded,
    });
    expect(await loadStartPageView(ref)).toMatchObject({
      kind: 'view',
      view: { issue: { start: { refusal: 'UNAVAILABLE', issue: null } } },
    });

    answer({ StartPageIssue: new Error('down'), ContributeOnboarding: onboarded });
    await expect(loadStartPageView(ref)).rejects.toBeInstanceOf(contribute.ContributeUnavailableError);
  });
});

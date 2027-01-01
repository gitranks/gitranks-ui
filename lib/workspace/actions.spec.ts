import { beforeEach, describe, expect, it, vi } from 'vitest';

const { graphqlDirect, auth } = vi.hoisted(() => ({ graphqlDirect: vi.fn(), auth: vi.fn() }));
vi.mock('server-only', () => ({}));
// A server action's cache expiry needs a request; the actions are called here without one.
vi.mock('next/cache', async (load) => ({ ...(await load<typeof import('next/cache')>()), revalidateTag: vi.fn() }));
vi.mock('@/auth', () => ({ auth }));
vi.mock('@/lib/auth/session-token', () => ({ currentSessionToken: async () => null }));
vi.mock('@/lib/graphql/graphql-direct', () => ({ graphqlDirect }));

const actions = {
  ...(await import('./settings/key-settings.actions')),
  ...(await import('./pull-request/attempts.actions')),
  ...(await import('./pull-request/replies.actions')),
  ...(await import('./mcp/mcp-oauth.actions')),
  ...(await import('./pull-request/proof.actions')),
  ...(await import('./shell/polling.actions')),
  ...(await import('./issue/issue-actions')),
  ...(await import('@/lib/contribute/actions')),
};
const { ContributeIssueStatusDocument, ContributeIssuesMaskedDocument } = await import('./graphql/issues.generated');
const { SetContributeEmailSettingsDocument } = await import('@/lib/workspace/graphql/settings.generated');
const { AddToContributeSetDocument } = await import('@/lib/workspace/graphql/set.generated');
const { SendContributeFeedbackDocument } = await import('@/lib/workspace/graphql/activity.generated');

type Action = (...args: never[]) => Promise<{ ok: boolean; error?: string; message?: string }>;

/** Every server action, with arguments that name another user wherever an argument could. */
const CALLS: Record<string, unknown[]> = {
  connectClaudeKey: [{ key: 'sk-ant-x', plan: 'MAX_5X', renewalDay: 14, confirmedLimit: true, githubLogin: 'mallory' }],
  readFeedComputedAt: [],
  removeClaudeKey: [],
  saveContributeSettings: [{ cycleCapUsd: 10, githubLogin: 'mallory' }],
  savePreferences: [{ languages: ['GO'], githubLogin: 'mallory' }],
  noteProviderInterest: ['OPENAI'],
  withdrawProviderInterest: ['OPENAI'],
  deleteContributeData: [],
  revokeGithubGrant: [],
  setContributeEmailSettings: [{ needsYou: 'OFF', githubLogin: 'mallory' }],
  skipIssue: ['I_1'],
  startIssue: ['I_1'],
  readIssueStatuses: [['I_1', 'I_2']],
  readIssuesPage: [{ after: 'c2', first: 2, filter: { languages: ['RUST'] }, githubLogin: 'mallory' }],
  approveAttempt: [{ id: 'A_1', title: 'Fix it', body: 'Fixes #1', dco: true, githubLogin: 'mallory' }],
  discardAttempt: ['A_1'],
  retryAttempt: ['A_1'],
  setPrTimeline: [{ attemptId: 'A_1', shown: false, nameWithOwner: 'acme/widgets', number: 42 }],
  startFollowUp: ['PR_1'],
  approveFollowUp: ['A_F1', 'Follow-up', [{ draftId: 'D_1', text: 'Renamed it.', send: true }]],
  setResolveHumanThreads: [true],
  vetoAutopilot: ['A_1'],
  hidePrNote: ['6650a1b2c3d4e5f6a7b8c9d0', true],
  fixPullRequest: [{ attemptId: 'A_1', kind: 'TITLE', title: 'fix: x', githubLogin: 'mallory' }],
  markNeedsYouHandled: ['PR_1'],
  ignoreReviewThreads: ['PR_1', ['C_1']],
  approveReply: ['D_1'],
  approveRepliesAsOneComment: ['A_F1', { draftIds: ['D_1', 'D_2'] }, 'key-0123456789'],
  dismissReply: ['D_1', 'NOT_NEEDED'],
  createMcpToken: ['laptop'],
  revokeMcpToken: ['T_1'],
  readAgentConnected: [{ tokenId: 'T_1', onboarded: true, githubLogin: 'mallory' }],
  approveContributeOAuth: ['aBcDeFgHiJkLmNoPqRsTuVwXyZ0123456789-_abcde'],
  sendBackToAgent: ['A_1', 'Add a test for tabs'],
  setContributeMode: ['STACK'],
  setContributeFallback: ['REPOS', 'SET_ONLY'],
  addToContributeSet: ['REPOS', 'vercel'],
  removeFromContributeSet: ['REPOS', ['R_1']],
  ignoreContributeRepo: ['R_1'],
  unignoreContributeRepo: ['R_1'],
  resolveContributeStack: [],
  readWorkspaceChanges: ['3.1', { activity: false, needsYou: false }],
  readNeedsYouCount: [],
  sendContributeFeedback: ['GATES', 'lodash is left out', { mode: 'STACK', githubLogin: 'mallory' }],
  approveContributeProof: ['PF_1', true],
  sendBackContributeProof: ['PF_1', 'Capture the log too'],
  discardContributeProof: ['PF_1'],
  takeBackContributeProof: ['PF_1'],
  postContributeProofReply: ['PF_1', 'Thanks for the review.'],
  retryContributeProof: ['PF_1'],
};

/** The actions about what the user works on: open to every signed-in login. */
const SET_ACTIONS = [
  'setContributeMode',
  'setContributeFallback',
  'addToContributeSet',
  'removeFromContributeSet',
  'ignoreContributeRepo',
  'unignoreContributeRepo',
  'resolveContributeStack',
  'sendContributeFeedback',
];
const loginOf = (name: string) => (SET_ACTIONS.includes(name) ? 'maslianok' : 'octocat');

const exported = Object.entries(actions).filter(([, value]) => typeof value === 'function') as [string, Action][];

describe('the Contribute server actions', () => {
  beforeEach(() => {
    graphqlDirect.mockReset();
    graphqlDirect.mockResolvedValue({});
    auth.mockReset();
  });

  it('are all covered here', () => {
    expect(exported.map(([name]) => name).sort()).toEqual(Object.keys(CALLS).sort());
  });

  it.each(Object.keys(CALLS))('%s runs as the signed-in user, never one named in its arguments', async (name) => {
    auth.mockResolvedValue({ user: { githubLogin: loginOf(name) }, expires: '2099-01-01' });
    const action = (actions as unknown as Record<string, Action>)[name];

    await action(...(CALLS[name] as never[]));

    expect(graphqlDirect).toHaveBeenCalledTimes(1);
    // A read may carry its time limit; nothing else.
    const { signal, ...options } = graphqlDirect.mock.calls[0][2];
    expect(options).toEqual({ source: 'client', githubLogin: loginOf(name) });
    if (signal !== undefined) expect(signal).toBeInstanceOf(AbortSignal);
  });

  it('saves the languages alone, never a kind or a size, so ones saved earlier are kept', async () => {
    auth.mockResolvedValue({ user: { githubLogin: 'octocat' }, expires: '2099-01-01' });
    await actions.savePreferences({ languages: ['GO'], kinds: ['BUG'], maxSize: 'M' } as never);
    expect(graphqlDirect.mock.calls[0][1]).toEqual({ preferences: { languages: ['GO'] } });
  });

  it("sends the session's email with a write, so Notify me's email has an address; never a malformed one", async () => {
    auth.mockResolvedValue({ user: { githubLogin: 'octocat', email: ' octo@example.com ' }, expires: '2099-01-01' });
    await actions.noteProviderInterest('CHATGPT');
    expect(graphqlDirect.mock.calls[0][2]).toEqual({
      source: 'client',
      githubLogin: 'octocat',
      accountEmail: 'octo@example.com',
    });

    graphqlDirect.mockClear();
    auth.mockResolvedValue({ user: { githubLogin: 'octocat', email: 'not an address' }, expires: '2099-01-01' });
    await actions.noteProviderInterest('CHATGPT');
    expect(graphqlDirect.mock.calls[0][2]).not.toHaveProperty('accountEmail', expect.anything());
  });

  it('sends the email with a set write too, and never with a read or a poll', async () => {
    auth.mockResolvedValue({ user: { githubLogin: 'maslianok', email: 'm@example.com' }, expires: '2099-01-01' });
    await actions.setContributeMode('STACK');
    expect(graphqlDirect.mock.calls[0][2]).toMatchObject({ accountEmail: 'm@example.com' });

    graphqlDirect.mockClear();
    await actions.readFeedComputedAt();
    expect(graphqlDirect.mock.calls[0][2]).not.toHaveProperty('accountEmail', expect.anything());
  });

  it('saves the Email rows with only the fields given and well-formed, and answers what the API saved', async () => {
    auth.mockResolvedValue({ user: { githubLogin: 'octocat' }, expires: '2099-01-01' });
    const saved = { to: 'o•••@example.com', needsYou: 'ONCE_A_DAY', ended: true, timeZone: 'Europe/Warsaw' };
    graphqlDirect.mockResolvedValueOnce({ setContributeEmailSettings: saved });
    await expect(
      actions.setContributeEmailSettings({ needsYou: 'ONCE_A_DAY', timeZone: ' Europe/Warsaw ' }),
    ).resolves.toEqual({ ok: true, data: saved });
    expect(graphqlDirect.mock.calls[0][0]).toBe(SetContributeEmailSettingsDocument);
    expect(graphqlDirect.mock.calls[0][1]).toEqual({ needsYou: 'ONCE_A_DAY', timeZone: 'Europe/Warsaw' });

    // The switch alone; a choice the API has no name for and a zone too long to be one are left out.
    graphqlDirect.mockClear();
    await actions.setContributeEmailSettings({
      ended: false,
      needsYou: 'WEEKLY' as never,
      timeZone: 'x'.repeat(65),
    });
    expect(graphqlDirect.mock.calls[0][1]).toEqual({ ended: false });

    // Nothing left to save: refused here, with no call.
    graphqlDirect.mockClear();
    await expect(actions.setContributeEmailSettings({ ended: 'yes' as never })).resolves.toEqual({
      ok: false,
      error: 'INVALID',
    });
    expect(graphqlDirect).not.toHaveBeenCalled();

    graphqlDirect.mockRejectedValueOnce(new Error(JSON.stringify([{ extensions: { code: 'NOT_FOUND' } }])));
    await expect(actions.setContributeEmailSettings({ ended: true })).resolves.toMatchObject({
      ok: false,
      error: 'NOT_FOUND',
    });
  });

  it.each(SET_ACTIONS)('%s goes to the API for any signed-in login: the modes are open to everyone', async (name) => {
    auth.mockResolvedValue({ user: { githubLogin: 'octocat' }, expires: '2099-01-01' });
    const action = (actions as unknown as Record<string, Action>)[name];

    await action(...(CALLS[name] as never[]));
    expect(graphqlDirect).toHaveBeenCalled();
    expect(graphqlDirect.mock.calls[0][2]).toMatchObject({ source: 'client', githubLogin: 'octocat' });
  });

  it.each(Object.keys(CALLS))(
    '%s calls nothing without a session, or with one that needs a new sign-in',
    async (name) => {
      const action = (actions as unknown as Record<string, Action>)[name];

      auth.mockResolvedValueOnce(null);
      expect(await action(...(CALLS[name] as never[]))).toEqual({ ok: false, error: 'SIGNED_OUT' });
      auth.mockResolvedValueOnce({
        user: { githubLogin: 'octocat' },
        error: 'RefreshTokenError',
        expires: '2099-01-01',
      });
      expect(await action(...(CALLS[name] as never[]))).toEqual({ ok: false, error: 'SIGNED_OUT' });

      expect(graphqlDirect).not.toHaveBeenCalled();
    },
  );
});

describe('the actions about what the user works on', () => {
  beforeEach(() => {
    graphqlDirect.mockReset();
    auth.mockReset();
    auth.mockResolvedValue({ user: { githubLogin: 'maslianok' }, expires: '2099-01-01' });
  });

  it('refuse a mode, list or fallback that is not one, and an empty or long add, before calling', async () => {
    expect(await actions.setContributeMode('NONE' as never)).toMatchObject({ ok: false, error: 'INVALID' });
    expect(await actions.setContributeFallback('ALL' as never, 'SET_ONLY')).toMatchObject({
      ok: false,
      error: 'INVALID',
    });
    expect(await actions.addToContributeSet('TARGETS' as never, 'vercel')).toMatchObject({
      ok: false,
      error: 'INVALID',
    });
    expect(await actions.addToContributeSet('REPOS', '   ')).toMatchObject({ ok: false, error: 'INVALID' });
    expect(await actions.addToContributeSet('REPOS', 'x'.repeat(201))).toMatchObject({ ok: false, error: 'INVALID' });
    expect(await actions.removeFromContributeSet('REPOS', [])).toMatchObject({ ok: false, error: 'INVALID' });
    expect(graphqlDirect).not.toHaveBeenCalled();
  });

  it('send an add trimmed', async () => {
    graphqlDirect.mockResolvedValue({ addToContributeSet: { added: [] } });
    await actions.addToContributeSet('SOURCES', '  @me ');

    expect(graphqlDirect).toHaveBeenCalledWith(
      AddToContributeSetDocument,
      { list: 'SOURCES', input: '@me' },
      { source: 'client', githubLogin: 'maslianok' },
    );
  });

  it('read a day limit as RATE_LIMITED, and a full ignore list as LIST_FULL', async () => {
    graphqlDirect.mockRejectedValueOnce(
      new Error(JSON.stringify([{ message: 'x', extensions: { code: 'RATE_LIMITED' } }])),
    );
    expect(await actions.resolveContributeStack()).toEqual({ ok: false, error: 'RATE_LIMITED' });
    graphqlDirect.mockRejectedValueOnce(
      new Error(JSON.stringify([{ message: 'x', extensions: { code: 'LIST_FULL' } }])),
    );
    expect(await actions.ignoreContributeRepo('R_1')).toEqual({ ok: false, error: 'LIST_FULL' });
  });

  it('send feedback trimmed, within its limit, with only the known parts of its context', async () => {
    expect(await actions.sendContributeFeedback('GATES', '  ')).toMatchObject({ ok: false, error: 'INVALID' });
    expect(await actions.sendContributeFeedback('GATES', 'x'.repeat(2001))).toMatchObject({
      ok: false,
      error: 'INVALID',
      message: 'Keep it to 2,000 characters at most.',
    });
    expect(await actions.sendContributeFeedback('PRAISE' as never, 'hi')).toMatchObject({
      ok: false,
      error: 'INVALID',
    });
    expect(graphqlDirect).not.toHaveBeenCalled();

    graphqlDirect.mockResolvedValue({ sendContributeFeedback: true });
    expect(
      await actions.sendContributeFeedback('GATES', ' lodash is left out ', {
        mode: 'STACK',
        repo: ' lodash/lodash ',
        reasons: ['OUTSIDE_MERGES', 'NOT_A_REASON' as never],
        githubLogin: 'mallory',
      } as never),
    ).toEqual({ ok: true, data: true });
    expect(graphqlDirect).toHaveBeenCalledWith(
      SendContributeFeedbackDocument,
      {
        topic: 'GATES',
        text: 'lodash is left out',
        context: { mode: 'STACK', repo: 'lodash/lodash', reasons: ['OUTSIDE_MERGES'] },
      },
      { source: 'client', githubLogin: 'maslianok' },
    );

    graphqlDirect.mockClear();
    await actions.sendContributeFeedback('OTHER', 'hello', { mode: 'NOPE' as never });
    expect(graphqlDirect.mock.calls[0][1]).toEqual({ topic: 'OTHER', text: 'hello' });
  });
});

describe('readIssueStatuses and readIssuesPage', () => {
  beforeEach(() => {
    graphqlDirect.mockReset();
    auth.mockReset();
    auth.mockResolvedValue({ user: { githubLogin: 'octocat' }, expires: '2099-01-01' });
  });

  it('asks about at most 50 ids, in order, and nothing for none', async () => {
    graphqlDirect.mockResolvedValue({ contributeIssueStatus: [] });
    const ids = Array.from({ length: 60 }, (_, at) => `I_${at}`);

    await actions.readIssueStatuses(['', ...ids] as string[]);
    expect(graphqlDirect).toHaveBeenCalledWith(
      ContributeIssueStatusDocument,
      { issueIds: ids.slice(0, 50) },
      { source: 'client', githubLogin: 'octocat' },
    );

    graphqlDirect.mockClear();
    expect(await actions.readIssueStatuses([])).toEqual({ ok: true, data: [] });
    expect(graphqlDirect).not.toHaveBeenCalled();
  });

  it('never asks about a masked row keyed by its mask id', async () => {
    graphqlDirect.mockResolvedValue({ contributeIssueStatus: [] });
    expect(await actions.readIssueStatuses(['mask:q7k2m9xa'])).toEqual({ ok: true, data: [] });
    expect(graphqlDirect).not.toHaveBeenCalled();
    await actions.readIssueStatuses(['mask:q7k2m9xa', 'I_1']);
    expect(graphqlDirect).toHaveBeenCalledWith(ContributeIssueStatusDocument, { issueIds: ['I_1'] }, expect.anything());
  });

  it('answers null when the API hides the statuses', async () => {
    graphqlDirect.mockResolvedValue({ contributeIssueStatus: null });

    expect(await actions.readIssueStatuses(['I_1'])).toEqual({ ok: true, data: null });
  });

  it('reads the next issues after the cursor, a page at most, under the known filters alone', async () => {
    graphqlDirect.mockResolvedValue({ contributeIssues: { items: [], next: null, total: 0, computedAt: null } });

    await actions.readIssuesPage({
      after: 'c2',
      first: 99,
      filter: { languages: ['RUST', 'COBOL' as never], kinds: 'BUG' as never, maxSize: 'M' },
    });
    expect(graphqlDirect).toHaveBeenCalledWith(
      ContributeIssuesMaskedDocument,
      { first: 10, after: 'c2', filter: { languages: ['RUST'], maxSize: 'M' } },
      { source: 'client', githubLogin: 'octocat' },
    );
    expect(graphqlDirect).toHaveBeenCalledTimes(1);

    graphqlDirect.mockClear();
    await actions.readIssuesPage({ after: 'c3', first: 0 });
    expect(graphqlDirect.mock.calls[0][1]).toEqual({ first: 1, after: 'c3' });

    graphqlDirect.mockClear();
    expect(await actions.readIssuesPage({ after: '', first: 2 })).toMatchObject({ ok: false, error: 'INVALID' });
    expect(graphqlDirect).not.toHaveBeenCalled();
  });
});

describe('readIssuesPage with masked rows', () => {
  beforeEach(() => {
    graphqlDirect.mockReset();
    auth.mockReset();
    auth.mockResolvedValue({ user: { githubLogin: 'octocat' }, expires: '2099-01-01' });
  });

  it('reads the page with each masked form, every masked row keyed by its mask id, node id or not', async () => {
    const named = { issueId: 'I_1', masked: null };
    const masked = { issueId: null, masked: { id: 'q7k2m9xa', title: 'Tags show twice' } };
    const withNode = { issueId: 'I_2', masked: { id: 'r3n8p1vd', title: 'A slow search' } };
    graphqlDirect.mockResolvedValue({
      contributeIssues: { items: [named, masked, withNode], next: null, total: 3, computedAt: null },
    });
    const read = await actions.readIssuesPage({ after: 'c2', first: 3 });
    expect(read.ok && read.data?.items.map(({ issueId }) => issueId)).toEqual([
      'I_1',
      'mask:q7k2m9xa',
      'mask:r3n8p1vd',
    ]);
    expect(graphqlDirect.mock.calls.map(([document]) => document)).toEqual([ContributeIssuesMaskedDocument]);
  });

  it('hands the browser nothing that names a masked issue, whatever the API sent beside its masked form', async () => {
    const leaky = {
      issueId: 'I_kwDOsecret',
      repositoryId: 'R_kgDOsecret',
      nameWithOwner: 'secret-org/secret-repo',
      number: 4242,
      url: 'https://github.com/secret-org/secret-repo/issues/4242',
      title: 'Secret title of the real issue',
      labels: ['secret-label'],
      why: 'secret reason',
      repoRules: { summary: 'secret-org rules' },
      masked: { id: 'q7k2m9xa', title: 'Tags show twice' },
    };
    graphqlDirect.mockResolvedValue({
      contributeIssues: { items: [leaky], next: null, total: 1, computedAt: null },
    });
    const read = await actions.readIssuesPage({ after: 'c2', first: 1 });
    const sent = JSON.stringify(read);
    for (const secret of ['secret', '4242', 'I_kwDO', 'R_kgDO']) expect(sent).not.toContain(secret);
    expect(read.ok && read.data?.items[0]).toMatchObject({ issueId: 'mask:q7k2m9xa', masked: leaky.masked });
  });

  it('fails once on an outage', async () => {
    graphqlDirect.mockRejectedValue(new Error('GraphQL error! 502: Bad Gateway'));
    expect(await actions.readIssuesPage({ after: 'c2', first: 2 })).toMatchObject({ ok: false, error: 'FAILED' });
    expect(graphqlDirect).toHaveBeenCalledTimes(1);
  });
});

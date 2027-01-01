import { beforeEach, describe, expect, it, vi } from 'vitest';

const { graphqlDirect, graphqlDirectPartial, viewerLogin } = vi.hoisted(() => ({
  graphqlDirect: vi.fn(),
  graphqlDirectPartial: vi.fn(),
  viewerLogin: vi.fn(),
}));
vi.mock('server-only', () => ({}));
vi.mock('@/lib/graphql/graphql-direct', () => ({ graphqlDirect, graphqlDirectPartial }));
vi.mock('@/lib/auth/viewer', () => ({ viewerLogin }));

const data = await import('./pull-request.data');
const documents = await import('@/lib/workspace/graphql/pull-request.generated');
const { prList, prRow } = await import('@/lib/workspace/__fixtures__/pull-request');

const REF = data.pullRequestRefOf('acme/widgets', 42, 'A_1');
const unknownField = () => new Error(JSON.stringify([{ message: 'Cannot query field "since" on type "X".' }]));

beforeEach(() => {
  graphqlDirect.mockReset();
  graphqlDirectPartial.mockReset();
  viewerLogin.mockReset();
  viewerLogin.mockResolvedValue('octocat');
});

describe("the pull request's reads", () => {
  it('names the fix as the API takes it', () => {
    expect(REF).toEqual({ owner: 'acme', repo: 'widgets', issue: 42, attempt: 'A_1' });
  });

  it('asks as the session user; null when the fix is not theirs, nothing read when the API fails', async () => {
    graphqlDirect.mockResolvedValueOnce({ pullRequestPage: null });
    await expect(data.loadPullRequestPage(REF)).resolves.toBeNull();
    expect(graphqlDirect.mock.calls[0][2]).toMatchObject({ source: 'ssr', githubLogin: 'octocat' });
    graphqlDirect.mockRejectedValueOnce(unknownField());
    await expect(data.loadPullRequestPage(REF)).resolves.toBeUndefined();
    graphqlDirect.mockResolvedValueOnce({ pullRequestApproval: null });
    await expect(data.loadPullRequestApproval(REF)).resolves.toBeNull();
    graphqlDirect.mockRejectedValueOnce(unknownField());
    await expect(data.loadPullRequestList()).resolves.toBeUndefined();
    viewerLogin.mockResolvedValue(null);
    await expect(data.loadPullRequestPage(REF)).resolves.toBeUndefined();
  });

  it("logs a page's own read that did not load with the fix and what went wrong, never a fix that is not theirs", async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    graphqlDirect.mockRejectedValueOnce(
      new Error(
        JSON.stringify([
          { message: 'down', path: ['pullRequestApproval'], extensions: { code: 'SERVICE_UNAVAILABLE' } },
        ]),
      ),
    );
    await expect(data.loadPullRequestApproval(REF)).resolves.toBeUndefined();
    expect(warn).toHaveBeenLastCalledWith(
      'Approve read failed for acme/widgets#42 (A_1): pullRequestApproval [SERVICE_UNAVAILABLE]',
    );
    graphqlDirect.mockResolvedValueOnce({ pullRequestApproval: { title: 'T' } });
    await expect(data.loadPullRequestApproval(REF)).resolves.toBeUndefined();
    expect(warn).toHaveBeenLastCalledWith('Approve not drawn for acme/widgets#42 (A_1): an answer it cannot read');
    graphqlDirect.mockResolvedValueOnce({ pullRequestPage: { attemptId: 'A_1' } });
    await expect(data.loadPullRequestPage(REF)).resolves.toBeUndefined();
    expect(warn).toHaveBeenLastCalledWith(
      'Pull request page not drawn for acme/widgets#42 (A_1): an answer it cannot read',
    );
    graphqlDirect.mockRejectedValueOnce(new Error('GraphQL error! 502: Bad Gateway'));
    await expect(data.loadPullRequestPage(REF)).resolves.toBeUndefined();
    expect(warn).toHaveBeenLastCalledWith(
      'Pull request page read failed for acme/widgets#42 (A_1): GraphQL error! 502: Bad Gateway',
    );
    warn.mockClear();
    graphqlDirect.mockResolvedValueOnce({ pullRequestApproval: null });
    await expect(data.loadPullRequestApproval(REF)).resolves.toBeNull();
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });

  it('gives each read a time limit, so a slow answer never holds the page', async () => {
    graphqlDirect.mockResolvedValue({});
    await data.loadPullRequestPage(REF);
    await data.loadPullRequestApproval(REF);
    await data.loadPullRequestList();
    await data.loadTimelineSwitch('A_1');
    expect(graphqlDirect).toHaveBeenCalledTimes(4);
    for (const [, , options] of graphqlDirect.mock.calls) expect(options.signal).toBeInstanceOf(AbortSignal);
    // Past the limit the read is aborted: the page says it did not load.
    graphqlDirect.mockRejectedValueOnce(new DOMException('The operation timed out.', 'TimeoutError'));
    await expect(data.loadPullRequestPage(REF)).resolves.toBeUndefined();
  });

  it("reads home's list with its newest merged one in one read, and nothing when that read fails", async () => {
    const row = {
      attemptId: 'A_1',
      repo: 'acme/widgets',
      issueNumber: 42,
      title: 'T',
      group: 'ENDED',
      box: 'MERGED',
      since: '2026-10-28T09:00:00.000Z',
    };
    graphqlDirect.mockResolvedValueOnce({
      pullRequestList: { rows: [row], open: 0, limit: 3, merged: { newest: row, newestPublicPage: true } },
    });
    const read = await data.loadPullRequestListWithMerged();
    expect(read?.rows).toHaveLength(1);
    expect(read?.merged).toMatchObject({ newest: { attemptId: 'A_1' }, newestPublicPage: true });
    expect(graphqlDirect.mock.calls[0][0]).toBe(documents.PullRequestListMergedDocument);
    expect(graphqlDirect.mock.calls[0][2].signal).toBeInstanceOf(AbortSignal);

    // An API that answers no `merged`: the list, and the box says it could not read.
    graphqlDirect.mockResolvedValueOnce({ pullRequestList: { rows: [row], open: 0, limit: 3 } });
    expect((await data.loadPullRequestListWithMerged())?.merged).toBeNull();

    // A failed read is not read, in one try: no second read after it.
    graphqlDirect.mockReset();
    graphqlDirect.mockRejectedValueOnce(unknownField());
    await expect(data.loadPullRequestListWithMerged()).resolves.toBeUndefined();
    expect(graphqlDirect).toHaveBeenCalledTimes(1);
    viewerLogin.mockResolvedValue(null);
    await expect(data.loadPullRequestListWithMerged()).resolves.toBeUndefined();
  });

  it('offers to hide or show the public page only when its approval carried the choice', async () => {
    const answer = (timeline: unknown) => graphqlDirect.mockResolvedValueOnce({ contributeAttempt: { timeline } });
    answer({ eligible: true, shown: true, hideable: true });
    await expect(data.loadTimelineSwitch('A_1')).resolves.toEqual({ shown: true });
    // Hidden by the person: shown again from the same line.
    answer({ eligible: true, shown: false, hideable: true });
    await expect(data.loadTimelineSwitch('A_1')).resolves.toEqual({ shown: false });
    answer({ eligible: true, shown: true, hideable: false });
    await expect(data.loadTimelineSwitch('A_1')).resolves.toBeNull();
    answer({ eligible: false, shown: null, hideable: true });
    await expect(data.loadTimelineSwitch('A_1')).resolves.toBeNull();
    graphqlDirect.mockRejectedValueOnce(unknownField());
    await expect(data.loadTimelineSwitch('A_1')).resolves.toBeNull();
  });
});

describe('the walkthroughs that wait for another pass', () => {
  const answerBy = (byDocument: Map<unknown, () => Promise<unknown>>) =>
    graphqlDirect.mockImplementation((document: unknown) => (byDocument.get(document) ?? (() => Promise.reject()))());

  it('reads them with their reasons in one operation of its own, with a time limit', async () => {
    answerBy(
      new Map<unknown, () => Promise<unknown>>([
        [
          documents.BlockedWalkthroughReasonsDocument,
          async () => ({
            contributeNeedsYou: {
              items: [{ kind: 'LESSON_BLOCKED', attemptId: 'A_1', facts: { blockedReason: 'unclear' } }],
            },
          }),
        ],
      ]),
    );
    const blocked = await data.loadBlockedWalkthroughs();
    expect(blocked?.get('A_1')).toEqual({ reason: 'A question is unclear.' });
    // One read of the "needs you" items, not two.
    expect(graphqlDirect).toHaveBeenCalledOnce();
    expect(graphqlDirect.mock.calls[0][2].signal).toBeInstanceOf(AbortSignal);
  });

  it('keeps the title and the button when only the reason fails, and nothing when the kinds fail', async () => {
    answerBy(
      new Map<unknown, () => Promise<unknown>>([
        [
          documents.NeedsYouKindsDocument,
          async () => ({ contributeNeedsYou: { items: [{ kind: 'LESSON_BLOCKED', attemptId: 'A_1' }] } }),
        ],
        [documents.BlockedWalkthroughReasonsDocument, () => Promise.reject(unknownField())],
      ]),
    );
    expect((await data.loadBlockedWalkthroughs())?.get('A_1')).toEqual({ reason: null });
    answerBy(new Map());
    await expect(data.loadBlockedWalkthroughs()).resolves.toBeNull();
  });
});

describe('the files to look at on Approve', () => {
  it("reads them for the attempt asked, and nothing for another's answer, a failure or no sign-in", async () => {
    graphqlDirect.mockResolvedValueOnce({
      contributeAttempt: {
        attemptId: 'A_1',
        flaggedFiles: [{ path: 'uv.lock', kind: 'lockfile', added: 3, removed: 0, bytes: null }],
        leftOut: [],
      },
    });
    await expect(data.loadFlaggedFiles('A_1')).resolves.toEqual({
      files: [{ path: 'uv.lock', kind: 'lockfile', added: 3, removed: 0, bytes: null }],
      leftOut: [],
    });
    expect(graphqlDirect.mock.calls[0][0]).toBe(documents.AttemptFlaggedFilesDocument);
    graphqlDirect.mockResolvedValueOnce({ contributeAttempt: { attemptId: 'A_2', flaggedFiles: [], leftOut: [] } });
    await expect(data.loadFlaggedFiles('A_1')).resolves.toBeNull();
    graphqlDirect.mockRejectedValueOnce(unknownField());
    await expect(data.loadFlaggedFiles('A_1')).resolves.toBeNull();
    viewerLogin.mockResolvedValue(null);
    await expect(data.loadFlaggedFiles('A_1')).resolves.toBeNull();
  });
});

describe("the pull requests the person's own agent opened", () => {
  const ANSWER = {
    data: {
      contributeContributions: { items: [{ attemptId: 'A_1', openedBy: 'AGENT' }] },
      contributeNeedsYou: { complete: true, items: [] },
    },
  };
  const list = prList({ rows: [prRow('OPEN', { attemptId: 'A_1', number: 7, costUsd: null })] });

  it('reads them as the session user with a time limit, and keeps the half the API answered', async () => {
    graphqlDirectPartial.mockResolvedValueOnce(ANSWER);
    await expect(data.loadOwnOpened()).resolves.toEqual({
      opened: new Map([['A_1', { needs: null, say: null }]]),
      complete: true,
    });
    const [document, , options] = graphqlDirectPartial.mock.calls[0];
    expect(document).toBe(documents.OwnOpenedPullRequestsDocument);
    expect(options).toMatchObject({ githubLogin: 'octocat' });
    expect(options.signal).toBeInstanceOf(AbortSignal);
    graphqlDirectPartial.mockResolvedValueOnce({ data: { ...ANSWER.data, contributeNeedsYou: null } });
    await expect(data.loadOwnOpened()).resolves.toMatchObject({ complete: false });
  });

  it('is null on a failure or signed out, and the list is then as it was', async () => {
    graphqlDirectPartial.mockRejectedValue(new Error('down'));
    await expect(data.loadOwnOpened()).resolves.toBeNull();
    await expect(data.markOwnOpened(list)).resolves.toBe(list);
    viewerLogin.mockRejectedValue(new Error('no session'));
    await expect(data.loadOwnOpened()).resolves.toBeNull();
    viewerLogin.mockResolvedValue(null);
    await expect(data.loadOwnOpened()).resolves.toBeNull();
  });

  it('marks a list with the read it is given or its own, and asks nothing when no row may be one', async () => {
    graphqlDirectPartial.mockResolvedValue(ANSWER);
    expect((await data.markOwnOpened(list)).rows[0].ownOpened).toEqual({ needs: null, say: null });
    expect(graphqlDirectPartial).toHaveBeenCalledOnce();
    expect((await data.markOwnOpened(list, data.loadOwnOpened())).rows[0].ownOpened).toBeDefined();
    expect(graphqlDirectPartial).toHaveBeenCalledTimes(2);
    const hosted = prList({ rows: [prRow('OPEN', { number: 7, costUsd: 0.4 }), prRow('FIXING', { number: null })] });
    await expect(data.markOwnOpened(hosted)).resolves.toBe(hosted);
    expect(graphqlDirectPartial).toHaveBeenCalledTimes(2);
  });
});

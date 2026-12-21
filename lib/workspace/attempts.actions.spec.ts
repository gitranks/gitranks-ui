import { beforeEach, describe, expect, it, vi } from 'vitest';

const { graphqlDirect, auth } = vi.hoisted(() => ({ graphqlDirect: vi.fn(), auth: vi.fn() }));
vi.mock('server-only', () => ({}));
// A server action's cache expiry needs a request; the actions are called here without one.
vi.mock('next/cache', async (load) => ({ ...(await load<typeof import('next/cache')>()), revalidateTag: vi.fn() }));
vi.mock('@/auth', () => ({ auth }));
vi.mock('@/lib/graphql/graphql-direct', () => ({ graphqlDirect }));

const actions = {
  ...(await import('./attempts.actions')),
};
const { ApproveAttemptDocument, DiscardAttemptDocument, FixContributePullRequestDocument } = await import(
  '@/lib/workspace/graphql/attempt.generated'
);

describe('approveAttempt and discardAttempt', () => {
  beforeEach(() => {
    graphqlDirect.mockReset();
    auth.mockReset();
    auth.mockResolvedValue({ user: { githubLogin: 'octocat' }, expires: '2099-01-01' });
  });

  it('sends the trimmed title and body, and the sign-off only when it is ticked', async () => {
    graphqlDirect.mockResolvedValue({ approveAttempt: { attemptId: 'A_1', state: 'SUBMITTING' } });

    const result = await actions.approveAttempt({
      id: 'A_1',
      title: '  Fix it ',
      body: ' Body\n',
      dco: 'yes' as never,
    });

    expect(result).toEqual({ ok: true, data: { attemptId: 'A_1', state: 'SUBMITTING' } });
    expect(graphqlDirect).toHaveBeenCalledWith(
      ApproveAttemptDocument,
      { id: 'A_1', title: 'Fix it', body: 'Body', dco: false },
      { source: 'client', githubLogin: 'octocat' },
    );
  });

  it('refuses an empty or too long title, and a too long body, without calling the API', async () => {
    expect(await actions.approveAttempt({ id: 'A_1', title: ' ', body: '', dco: false })).toMatchObject({
      ok: false,
      error: 'INVALID',
    });
    expect(await actions.approveAttempt({ id: 'A_1', title: 'x'.repeat(257), body: '', dco: false })).toMatchObject({
      ok: false,
      error: 'INVALID',
    });
    expect(
      await actions.approveAttempt({ id: 'A_1', title: 'Fix', body: 'x'.repeat(60_001), dco: false }),
    ).toMatchObject({
      ok: false,
      error: 'INVALID',
    });
    expect(graphqlDirect).not.toHaveBeenCalled();
  });

  it("passes on the API's refusal of an attempt that is not in review any more", async () => {
    graphqlDirect.mockRejectedValue(
      new Error(JSON.stringify([{ message: 'The attempt is not in review', extensions: { code: 'CONFLICT' } }])),
    );

    expect(await actions.discardAttempt('A_1')).toEqual({
      ok: false,
      error: 'INVALID',
      message: 'The attempt is not in review',
    });
    expect(graphqlDirect).toHaveBeenCalledWith(
      DiscardAttemptDocument,
      { id: 'A_1' },
      { source: 'client', githubLogin: 'octocat' },
    );
  });

  it('says an attempt that is not the user’s was not found', async () => {
    graphqlDirect.mockRejectedValue(
      new Error(JSON.stringify([{ message: 'nope', extensions: { code: 'NOT_FOUND' } }])),
    );

    expect(await actions.discardAttempt('A_2')).toEqual({ ok: false, error: 'NOT_FOUND' });
  });
});

describe('the open pull request fixes', () => {
  beforeEach(() => {
    graphqlDirect.mockReset();
    auth.mockReset();
    auth.mockResolvedValue({ user: { githubLogin: 'octocat' }, expires: '2099-01-01' });
  });

  it('sends one fix as the signed-in user, and refuses a kind or a title we do not send', async () => {
    graphqlDirect.mockResolvedValue({ fixContributePullRequest: { attemptId: 'A_1' } });
    await expect(actions.fixPullRequest({ attemptId: 'A_1', kind: 'TITLE', title: '  fix: x  ' })).resolves.toEqual({
      ok: true,
      data: { attemptId: 'A_1' },
    });
    expect(graphqlDirect).toHaveBeenCalledWith(
      FixContributePullRequestDocument,
      { attemptId: 'A_1', kind: 'TITLE', title: 'fix: x', body: undefined },
      { source: 'client', githubLogin: 'octocat' },
    );
    await actions.fixPullRequest({ attemptId: 'A_1', kind: 'CHANGELOG' });
    expect(graphqlDirect).toHaveBeenLastCalledWith(
      FixContributePullRequestDocument,
      { attemptId: 'A_1', kind: 'CHANGELOG', title: undefined, body: undefined },
      { source: 'client', githubLogin: 'octocat' },
    );
    graphqlDirect.mockClear();
    expect(await actions.fixPullRequest({ attemptId: 'A_1', kind: 'MERGE' as never })).toMatchObject({
      error: 'INVALID',
    });
    expect(await actions.fixPullRequest({ attemptId: 'A_1', kind: 'TITLE', title: ' ' })).toMatchObject({
      error: 'INVALID',
    });
    expect(graphqlDirect).not.toHaveBeenCalled();
  });
});

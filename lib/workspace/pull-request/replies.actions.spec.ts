import { beforeEach, describe, expect, it, vi } from 'vitest';

const { graphqlDirect, auth } = vi.hoisted(() => ({ graphqlDirect: vi.fn(), auth: vi.fn() }));
vi.mock('server-only', () => ({}));
// A server action's cache expiry needs a request; the actions are called here without one.
vi.mock('next/cache', async (load) => ({ ...(await load<typeof import('next/cache')>()), revalidateTag: vi.fn() }));
vi.mock('@/auth', () => ({ auth }));
vi.mock('@/lib/graphql/graphql-direct', () => ({ graphqlDirect }));

const actions = {
  ...(await import('./attempts.actions')),
  ...(await import('./replies.actions')),
};
const {
  ApproveAttemptDocument,
  ApproveFollowUpDocument,
  RetryAttemptDocument,
  StartFollowUpDocument,
  StartFollowUpOnDocument,
  MarkNeedsYouHandledDocument,
  MarkNeedsYouHandledKindsDocument,
  VetoAutopilotDocument,
} = await import('@/lib/workspace/graphql/attempt.generated');
const { ApproveRepliesAsOneCommentDocument, ApproveReplyDocument, DismissReplyDocument } = await import(
  '@/lib/workspace/graphql/follow-ups.generated'
);
const { IgnoreReviewThreadsDocument } = await import('@/lib/workspace/graphql/follow-ups.generated');

describe('the follow-up actions', () => {
  beforeEach(() => {
    graphqlDirect.mockReset();
    auth.mockReset();
    auth.mockResolvedValue({ user: { githubLogin: 'octocat' }, expires: '2099-01-01' });
  });

  it.each([
    ['startFollowUp', StartFollowUpDocument, 'PR_1', { prId: 'PR_1' }, 'startFollowUp'],
    ['vetoAutopilot', VetoAutopilotDocument, 'A_1', { attemptId: 'A_1' }, 'vetoAutopilot'],
    ['markNeedsYouHandled', MarkNeedsYouHandledDocument, 'PR_1', { prId: 'PR_1' }, 'markNeedsYouHandled'],
    ['approveReply', ApproveReplyDocument, 'D_1', { draftId: 'D_1' }, 'approveReply'],
  ] as const)(
    '%s sends its one id, as the signed-in user, and answers what the API did',
    async (name, document, id, variables, field) => {
      graphqlDirect.mockResolvedValue({ [field]: { ok: id } });
      const action = (actions as unknown as Record<string, (value: string) => Promise<unknown>>)[name];

      expect(await action(id)).toEqual({ ok: true, data: { ok: id } });
      expect(graphqlDirect).toHaveBeenCalledWith(document, variables, { source: 'client', githubLogin: 'octocat' });
    },
  );

  it('approves a refused thread reply as a comment, and dismisses a reply with its reason', async () => {
    graphqlDirect.mockResolvedValue({ approveReply: { ok: 'D_1' } });
    expect(await actions.approveReply('D_1', true)).toEqual({ ok: true, data: { ok: 'D_1' } });
    expect(graphqlDirect).toHaveBeenCalledWith(
      ApproveReplyDocument,
      { draftId: 'D_1', asComment: true },
      { source: 'client', githubLogin: 'octocat' },
    );

    graphqlDirect.mockResolvedValue({ dismissReply: { ok: 'D_1' } });
    expect(await actions.dismissReply('D_1', 'POSTED_BY_HAND')).toEqual({ ok: true, data: { ok: 'D_1' } });
    expect(graphqlDirect).toHaveBeenLastCalledWith(
      DismissReplyDocument,
      { draftId: 'D_1', reason: 'POSTED_BY_HAND' },
      { source: 'client', githubLogin: 'octocat' },
    );
    graphqlDirect.mockClear();
    // The two reasons the API alone gives are never the user's to send.
    for (const reason of ['THREAD_RESOLVED', 'NO_REPLY']) {
      expect(await actions.dismissReply('D_1', reason as never)).toMatchObject({ ok: false, error: 'INVALID' });
    }
    expect(graphqlDirect).not.toHaveBeenCalled();
  });

  it('marks the kinds a row names as handled, the two the user alone acts on among them', async () => {
    graphqlDirect.mockResolvedValue({ markNeedsYouHandled: { ok: 'PR_1' } });
    for (const kinds of [['CHECK_YOURS'], ['CONVERSATION'], ['CONVERSATION', 'CHECK_YOURS']] as const) {
      expect(await actions.markNeedsYouHandled('PR_1', [...kinds])).toEqual({ ok: true, data: { ok: 'PR_1' } });
      expect(graphqlDirect).toHaveBeenLastCalledWith(
        MarkNeedsYouHandledKindsDocument,
        { prId: 'PR_1', kinds: [...kinds] },
        { source: 'client', githubLogin: 'octocat' },
      );
    }
    // A kind this UI does not know is never sent; with none left, nothing is.
    graphqlDirect.mockClear();
    expect(await actions.markNeedsYouHandled('PR_1', ['SOMETHING_NEW' as never])).toMatchObject({
      ok: false,
      error: 'INVALID',
    });
    expect(graphqlDirect).not.toHaveBeenCalled();
  });

  it('posts replies as one comment, or tries a failed comment again, with the click’s key', async () => {
    graphqlDirect.mockResolvedValue({ approveRepliesAsOneComment: { batches: [], drafts: [] } });
    expect(await actions.approveRepliesAsOneComment('A_F1', { draftIds: ['D_1', 'D_2'] }, 'key-0123456789')).toEqual({
      ok: true,
      data: { batches: [], drafts: [] },
    });
    expect(graphqlDirect).toHaveBeenLastCalledWith(
      ApproveRepliesAsOneCommentDocument,
      { attemptId: 'A_F1', requestId: 'key-0123456789', draftIds: ['D_1', 'D_2'] },
      { source: 'client', githubLogin: 'octocat' },
    );
    await actions.approveRepliesAsOneComment('A_F1', { batchId: 'B_1' }, 'key-0123456789');
    expect(graphqlDirect).toHaveBeenLastCalledWith(
      ApproveRepliesAsOneCommentDocument,
      { attemptId: 'A_F1', requestId: 'key-0123456789', batchId: 'B_1' },
      { source: 'client', githubLogin: 'octocat' },
    );
    // The API's refusal comes back with its words: the card says them.
    graphqlDirect.mockRejectedValueOnce(
      new Error(
        JSON.stringify([
          {
            message: 'This request was already used for other replies. Reload the page.',
            extensions: { code: 'CONFLICT' },
          },
        ]),
      ),
    );
    expect(await actions.approveRepliesAsOneComment('A_F1', { draftIds: ['D_1'] }, 'key-0123456789')).toEqual({
      ok: false,
      error: 'INVALID',
      message: 'This request was already used for other replies. Reload the page.',
    });

    // A key not of the API's shape, no reply, too many, or both a batch and replies: refused here, nothing sent.
    graphqlDirect.mockClear();
    for (const [target, key] of [
      [{ draftIds: ['D_1'] }, 'short'],
      [{ draftIds: ['D_1'] }, 'has spaces in it'],
      [{ draftIds: [] }, 'key-0123456789'],
      [{ draftIds: Array.from({ length: 31 }, (_, index) => `D_${index}`) }, 'key-0123456789'],
      [{ draftIds: ['D_1'], batchId: 'B_1' }, 'key-0123456789'],
      [{}, 'key-0123456789'],
    ] as const) {
      expect(await actions.approveRepliesAsOneComment('A_F1', target as never, key)).toMatchObject({
        ok: false,
        error: 'INVALID',
      });
    }
    expect(graphqlDirect).not.toHaveBeenCalled();
  });

  it('ignores review comments, or brings them back, and refuses an empty choice', async () => {
    graphqlDirect.mockResolvedValue({ ignoreReviewThreads: ['C_1'] });
    expect(await actions.ignoreReviewThreads('PR_1', ['C_1'])).toEqual({ ok: true, data: ['C_1'] });
    expect(graphqlDirect).toHaveBeenCalledWith(
      IgnoreReviewThreadsDocument,
      { prId: 'PR_1', commentIds: ['C_1'], ignore: true },
      { source: 'client', githubLogin: 'octocat' },
    );
    graphqlDirect.mockResolvedValue({ ignoreReviewThreads: [] });
    await actions.ignoreReviewThreads('PR_1', ['C_1'], false);
    expect(graphqlDirect).toHaveBeenLastCalledWith(
      IgnoreReviewThreadsDocument,
      { prId: 'PR_1', commentIds: ['C_1'], ignore: false },
      { source: 'client', githubLogin: 'octocat' },
    );
    graphqlDirect.mockReset();
    expect(await actions.ignoreReviewThreads('PR_1', [])).toMatchObject({ ok: false, error: 'INVALID' });
    expect(graphqlDirect).not.toHaveBeenCalled();
  });

  it('passes on a refusal in its own words, for the page to put plainly', async () => {
    graphqlDirect.mockRejectedValue(
      new Error(
        JSON.stringify([
          { message: 'A follow-up is already under way on this pull request', extensions: { code: 'CONFLICT' } },
        ]),
      ),
    );

    expect(await actions.startFollowUp('PR_1')).toEqual({
      ok: false,
      error: 'INVALID',
      message: 'A follow-up is already under way on this pull request',
    });
  });

  it("approves a follow-up with the title the API needs, an empty body and no sign-off of the user's own", async () => {
    graphqlDirect.mockResolvedValue({ approveAttempt: { attemptId: 'A_F1', state: 'SUBMITTING' } });

    await actions.approveAttempt({ id: 'A_F1', title: 'Follow-up on pull request #1419', body: '', dco: false });

    expect(graphqlDirect).toHaveBeenCalledWith(
      ApproveAttemptDocument,
      { id: 'A_F1', title: 'Follow-up on pull request #1419', body: '', dco: false },
      { source: 'client', githubLogin: 'octocat' },
    );
  });
});

describe('the follow-up flow’s actions', () => {
  beforeEach(() => {
    graphqlDirect.mockReset();
    auth.mockReset();
    auth.mockResolvedValue({ user: { githubLogin: 'octocat' }, expires: '2099-01-01' });
  });
  const as = { source: 'client', githubLogin: 'octocat' };

  it('starts a follow-up on the comments chosen, and refuses none chosen before asking', async () => {
    graphqlDirect.mockResolvedValue({ startFollowUp: { attemptId: 'A_F2' } });
    await actions.startFollowUp('PR_1', ['C_1', 'C_2']);
    expect(graphqlDirect).toHaveBeenCalledWith(
      StartFollowUpOnDocument,
      { prId: 'PR_1', commentIds: ['C_1', 'C_2'] },
      as,
    );

    graphqlDirect.mockReset();
    expect(await actions.startFollowUp('PR_1', [])).toMatchObject({ ok: false, error: 'INVALID' });
    expect(graphqlDirect).not.toHaveBeenCalled();
  });

  it('sends the user’s note to the agent trimmed, leaves an empty one out, and refuses one too long', async () => {
    graphqlDirect.mockResolvedValue({ startFollowUp: { attemptId: 'A_F3' } });
    await actions.startFollowUp('PR_1', undefined, '  The lint rule is wrong here.  ');
    expect(graphqlDirect).toHaveBeenCalledWith(
      StartFollowUpDocument,
      { prId: 'PR_1', reason: 'The lint rule is wrong here.' },
      as,
    );
    // The review feedback card's start: the comments chosen and the note, together.
    await actions.startFollowUp('PR_1', ['C_1'], ' Also the flaky test. ');
    expect(graphqlDirect).toHaveBeenLastCalledWith(
      StartFollowUpOnDocument,
      { prId: 'PR_1', commentIds: ['C_1'], reason: 'Also the flaky test.' },
      as,
    );

    graphqlDirect.mockClear();
    await actions.startFollowUp('PR_1', undefined, '   ');
    await actions.startFollowUp('PR_1', ['C_1'], '');
    expect(graphqlDirect.mock.calls.map(([document, variables]) => [document, variables])).toEqual([
      [StartFollowUpDocument, { prId: 'PR_1' }],
      [StartFollowUpOnDocument, { prId: 'PR_1', commentIds: ['C_1'] }],
    ]);

    graphqlDirect.mockClear();
    expect(await actions.startFollowUp('PR_1', undefined, 'x'.repeat(2_001))).toMatchObject({
      ok: false,
      error: 'INVALID',
    });
    expect(graphqlDirect).not.toHaveBeenCalled();
  });

  it('tries a stop again with the user’s note trimmed, null when empty, and refuses one too long', async () => {
    graphqlDirect.mockResolvedValue({ retryAttempt: { attemptId: 'A_2' } });
    expect(await actions.retryAttempt('A_1', '  The maintainer invited anyone.  ')).toEqual({
      ok: true,
      data: { attemptId: 'A_2' },
    });
    expect(graphqlDirect).toHaveBeenCalledWith(
      RetryAttemptDocument,
      { id: 'A_1', note: 'The maintainer invited anyone.' },
      as,
    );

    graphqlDirect.mockClear();
    await actions.retryAttempt('A_1', '   ');
    await actions.retryAttempt('A_1');
    expect(graphqlDirect.mock.calls.map(([document, variables]) => [document, variables])).toEqual([
      [RetryAttemptDocument, { id: 'A_1', note: null }],
      [RetryAttemptDocument, { id: 'A_1', note: null }],
    ]);

    graphqlDirect.mockClear();
    expect(await actions.retryAttempt('A_1', 'x'.repeat(2_001))).toMatchObject({ ok: false, error: 'INVALID' });
    expect(graphqlDirect).not.toHaveBeenCalled();
  });

  it('approves a follow-up with its replies trimmed, and refuses a reply to post with no text', async () => {
    graphqlDirect.mockResolvedValue({ approveAttempt: { attemptId: 'A_F1', state: 'SUBMITTING' } });
    await actions.approveFollowUp('A_F1', 'Follow-up on pull request #1419', [
      { draftId: 'D_1', text: '  Renamed it.  ', send: true },
      { draftId: 'D_2', text: '', send: false },
    ]);
    expect(graphqlDirect).toHaveBeenCalledWith(
      ApproveFollowUpDocument,
      {
        id: 'A_F1',
        title: 'Follow-up on pull request #1419',
        replies: [
          { draftId: 'D_1', text: 'Renamed it.', send: true },
          { draftId: 'D_2', text: '', send: false },
        ],
      },
      as,
    );

    graphqlDirect.mockReset();
    const empty = await actions.approveFollowUp('A_F1', 't', [{ draftId: 'D_1', text: ' ', send: true }]);
    expect(empty).toMatchObject({ ok: false, error: 'INVALID', message: expect.stringContaining('no text') });
    expect(graphqlDirect).not.toHaveBeenCalled();
  });
});

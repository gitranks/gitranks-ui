import { print } from 'graphql';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { graphqlDirect, graphqlDirectPartial, auth } = vi.hoisted(() => ({
  graphqlDirect: vi.fn(),
  graphqlDirectPartial: vi.fn(),
  auth: vi.fn(),
}));
vi.mock('server-only', () => ({}));
vi.mock('@/auth', () => ({ auth }));
vi.mock('@/lib/graphql/graphql-direct', () => ({ graphqlDirect, graphqlDirectPartial }));

const { ContributeUnavailableError } = await import('./unavailable');
const { loadAttempt, loadAttempts, loadIssueAttempt, loadRepliesWaiting } = await import('./attempt.data');
const { readySince } = await import('./move-cards');
const { answerOf } = await import('./__fixtures__/attempt-api');
const { detail, followUps, needsYou, ownAgentAttempt } = await import('./__fixtures__/contribute-attempts');
const { nextForProof } = await import('./__fixtures__/needs-you');
const {
  ContributeAttemptDocument,
  ContributeAttemptRepliesDocument,
  ContributeAttemptRunsDocument,
  ContributeAttemptsDocument,
  ContributeAttemptTermsDocument,
} = await import('./graphql/attempt.generated');
const { ContributeAttemptsFollowUpsDocument, ContributeRepliesWaitingDocument, ContributeRepliesWaitingPlanDocument } =
  await import('./graphql/follow-ups.generated');

const graphqlError = (code: string, message = 'refused') =>
  new Error(JSON.stringify([{ message, extensions: { code } }]));

describe('loadAttempt', () => {
  const warn = vi.spyOn(console, 'warn');
  const FIRST = detail({
    ...ownAgentAttempt,
    reviewAt: '2026-10-27T12:00:00.000Z',
    needsYou: needsYou(),
    followUps: followUps({ history: [], lastEndedAt: '2026-10-28T11:00:00.000Z' }),
    replyDrafts: [],
    dcoRequired: true,
  });

  beforeEach(() => {
    for (const mock of [graphqlDirect, graphqlDirectPartial, auth, warn]) mock.mockReset();
    warn.mockImplementation(() => undefined);
    auth.mockResolvedValue({ user: { githubLogin: 'octocat' }, expires: '2099-01-01' });
    graphqlDirect.mockImplementation(async (document) => answerOf(document, FIRST).data);
    graphqlDirectPartial.mockImplementation(async (document) => answerOf(document, FIRST));
  });
  afterEach(() => warn.mockReset());

  it('reads the attempt in four requests, as the signed-in user', async () => {
    expect(await loadAttempt('A_1')).toMatchObject({
      attemptId: 'A_1',
      state: 'REVIEW',
      replyDrafts: [],
      needsYou: FIRST.needsYou,
      followUps: FIRST.followUps,
      runner: 'MCP',
      dcoRequired: true,
    });
    const calls = [...graphqlDirect.mock.calls, ...graphqlDirectPartial.mock.calls];
    expect(calls.map(([document]) => document)).toEqual([
      ContributeAttemptDocument,
      ContributeAttemptRepliesDocument,
      ContributeAttemptRunsDocument,
      ContributeAttemptTermsDocument,
    ]);
    for (const [, ...rest] of calls) expect(rest).toEqual([{ id: 'A_1' }, { source: 'ssr', githubLogin: 'octocat' }]);
    expect(warn).not.toHaveBeenCalled();
  });

  it('asks the API when the attempt became ready: the ready cards sort and count their wait from it', async () => {
    const read = await loadAttempt('A_1');
    expect(read && readySince(read)).toBe('2026-10-27T12:00:00.000Z');
  });

  it("is null, a 404, signed out, hidden, or for an attempt that is not the user's, with nothing logged", async () => {
    auth.mockResolvedValueOnce(null);
    expect(await loadAttempt('A_1')).toBeNull();
    expect(graphqlDirect).not.toHaveBeenCalled();

    graphqlDirectPartial.mockRejectedValue(graphqlError('NOT_FOUND'));
    graphqlDirect.mockResolvedValueOnce({ contributeAttempt: null });
    expect(await loadAttempt('A_1')).toBeNull();
    graphqlDirect.mockRejectedValueOnce(graphqlError('NOT_FOUND'));
    expect(await loadAttempt('A_2')).toBeNull();
    graphqlDirect.mockRejectedValueOnce(graphqlError('BAD_USER_INPUT'));
    expect(await loadAttempt('not-an-id')).toBeNull();
    expect(warn).not.toHaveBeenCalled();
  });

  it('is undefined while the API does not answer the review, and throws on an outage', async () => {
    graphqlDirectPartial.mockRejectedValue(new Error('GraphQL error! 502: Bad Gateway'));
    graphqlDirect.mockRejectedValueOnce(new Error('[{"message":"Cannot query field \\"contributeAttempt\\""}]'));
    expect(await loadAttempt('A_1')).toBeUndefined();

    graphqlDirect.mockRejectedValueOnce(new Error('GraphQL error! 502: Bad Gateway'));
    await expect(loadAttempt('A_1')).rejects.toBeInstanceOf(ContributeUnavailableError);
    expect(warn.mock.calls).toEqual([['Attempt read failed for A_1: GraphQL error! 502: Bad Gateway']]);
  });

  it.each([
    ['ContributeAttemptReplies', ContributeAttemptRepliesDocument, 'replyDrafts', 'needsYou'],
    ['ContributeAttemptRuns', ContributeAttemptRunsDocument, 'needsYou', 'runner'],
    ['ContributeAttemptTerms', ContributeAttemptTermsDocument, 'runner', 'replyDrafts'],
  ])('stays without %s, whose loss is one log line', async (name, lost, gone, kept) => {
    for (const answer of [
      () => Promise.reject(new Error('GraphQL error! 502: Bad Gateway')),
      () => Promise.reject(graphqlError('GRAPHQL_VALIDATION_FAILED')),
      async () => answerOf(lost, { ...FIRST, attemptId: 'A_2' }),
      async () => answerOf(lost, null),
    ]) {
      warn.mockClear();
      graphqlDirectPartial.mockImplementation((document) =>
        document === lost ? answer() : Promise.resolve(answerOf(document, FIRST)),
      );
      const read = await loadAttempt('A_1');
      expect(read).toMatchObject({ attemptId: 'A_1', state: 'REVIEW' });
      expect(read).not.toHaveProperty(gone);
      expect(read).toHaveProperty(kept);
      expect(warn.mock.calls).toEqual([[`Attempt read lost: ${name}`]]);
    }
  });

  it('keeps the proof without the runs: the connect page needs its ask alone', async () => {
    const asked = { ...FIRST, proof: nextForProof.connected.proof };
    graphqlDirectPartial.mockImplementation(async (document) => {
      if (document === ContributeAttemptRunsDocument) throw new Error('GraphQL error! 502: Bad Gateway');
      return answerOf(document, asked);
    });
    expect((await loadAttempt('A_1'))?.proof?.ask).toEqual(asked.proof?.ask);
  });

  it('is the review alone when the three are lost', async () => {
    graphqlDirectPartial.mockRejectedValue(new Error('GraphQL error! 502: Bad Gateway'));
    expect(await loadAttempt('A_1')).toEqual(answerOf(ContributeAttemptDocument, FIRST).data?.contributeAttempt);
    expect(warn).toHaveBeenCalledTimes(3);
  });

  it('leaves a field out that failed alone, whose loss is one log line that names it', async () => {
    graphqlDirectPartial.mockImplementation(async (document) =>
      answerOf(document, FIRST, ['needsYou.signals', 'proof']),
    );
    const read = await loadAttempt('A_1');
    expect(read).not.toHaveProperty('needsYou');
    expect(read).toHaveProperty('checkStatus');
    expect(warn.mock.calls).toEqual([
      ['Attempt field not read: ContributeAttemptRuns.needsYou'],
      ['Attempt field not read: ContributeAttemptTerms.proof'],
    ]);
  });

  it("asks for the check notes and a run's verdicts with their reasons", () => {
    const source = print(ContributeAttemptRunsDocument).replace(/\s+/g, ' ');
    expect(source).toContain('checkNotes { name kind why by round }');
    expect(source).toContain('checkVerdicts { name whose why }');
  });
});

describe('loadAttempts', () => {
  beforeEach(() => {
    graphqlDirect.mockReset();
    auth.mockReset();
    auth.mockResolvedValue({ user: { githubLogin: 'octocat' }, expires: '2099-01-01' });
  });

  it('ask for one state when given, as the signed-in user', async () => {
    graphqlDirect.mockResolvedValue({ contributeAttempts: [] });

    expect(await loadAttempts('REVIEW', 5)).toEqual([]);
    expect(graphqlDirect.mock.calls[0].slice(1)).toEqual([
      { first: 5, state: 'REVIEW' },
      { source: 'ssr', githubLogin: 'octocat' },
    ]);
  });

  it('are undefined, "not available yet", on any failure or when hidden', async () => {
    graphqlDirect.mockRejectedValue(graphqlError('GRAPHQL_VALIDATION_FAILED'));
    expect(await loadAttempts()).toBeUndefined();

    graphqlDirect.mockResolvedValue({ contributeAttempts: null });
    expect(await loadAttempts()).toBeUndefined();
  });
});

describe('the follow-up fields, read on their own', () => {
  beforeEach(() => {
    graphqlDirect.mockReset();
    auth.mockReset();
    auth.mockResolvedValue({ user: { githubLogin: 'octocat' }, expires: '2099-01-01' });
  });

  const NOT_YET = () => Promise.reject(new Error('[{"message":"Cannot query field \\"needsYou\\""}]'));
  const signals = { since: 'x', signals: [{ kind: 'COMMENT', at: 'x', detail: null }] };
  const rounds = {
    used: 1,
    autopilotRuns: 0,
    autopilotMax: 2,
    manualRuns: 1,
    recommended: false,
    currentAttemptId: null,
  };

  it('merge into the attempts by id, and leave them out when the API does not answer them', async () => {
    graphqlDirect.mockImplementation((document) =>
      document === ContributeAttemptsDocument
        ? Promise.resolve({ contributeAttempts: [{ attemptId: 'A_1' }, { attemptId: 'A_2' }] })
        : Promise.resolve({
            contributeAttempts: [{ attemptId: 'A_2', needsYou: signals, followUps: rounds, autosubmitAt: null }],
          }),
    );
    expect(await loadAttempts()).toEqual([
      { attemptId: 'A_1' },
      { attemptId: 'A_2', needsYou: signals, followUps: rounds, autosubmitAt: null },
    ]);
    expect(graphqlDirect.mock.calls.map(([document]) => document)).toContain(ContributeAttemptsFollowUpsDocument);

    graphqlDirect.mockImplementation((document) =>
      document === ContributeAttemptsDocument
        ? Promise.resolve({ contributeAttempts: [{ attemptId: 'A_1' }] })
        : NOT_YET(),
    );
    const [only] = (await loadAttempts()) ?? [];
    expect(only).toEqual({ attemptId: 'A_1' });
    expect('needsYou' in (only ?? {})).toBe(false);
  });
});

describe('the loaders, each operation settled on its own', () => {
  const notYet = () => Promise.reject(new Error('[{"message":"Cannot query field"}]'));

  beforeEach(() => {
    graphqlDirect.mockReset();
    auth.mockReset();
    auth.mockResolvedValue({ user: { githubLogin: 'octocat' }, expires: '2099-01-01' });
  });

  it("merges each waiting reply's plan by id, and leaves it out when it is not answered", async () => {
    const waiting = { draftId: 'D_1', state: 'DRAFT', attemptId: 'A_F1' };
    const answering = (plan: () => Promise<unknown>) =>
      graphqlDirect.mockImplementation(async (document) => {
        if (document === ContributeRepliesWaitingDocument) return { contributeRepliesWaiting: [waiting] };
        if (document === ContributeRepliesWaitingPlanDocument) return plan();
        return notYet();
      });
    const held = { reason: 'no_answer', note: 'No answer.', at: '2026-10-28T11:00:00.000Z' };
    answering(async () => ({ contributeRepliesWaiting: [{ draftId: 'D_1', heldBack: held, waitsForProbe: false }] }));
    expect(await loadRepliesWaiting()).toEqual([{ ...waiting, heldBack: held, waitsForProbe: false }]);
    answering(() => notYet());
    expect(await loadRepliesWaiting()).toEqual([waiting]);
  });
});

describe('loadIssueAttempt', () => {
  beforeEach(() => {
    graphqlDirect.mockReset();
    auth.mockReset();
    auth.mockResolvedValue({ user: { githubLogin: 'octocat' }, expires: '2099-01-01' });
  });

  it('logs a failed read with the address as one plain line, and nothing for an issue that is not theirs', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    graphqlDirect.mockResolvedValueOnce({ contributeAttemptRef: null });
    expect(await loadIssueAttempt('acme', 'widgets', 42)).toBeNull();
    expect(warn).not.toHaveBeenCalled();
    graphqlDirect.mockRejectedValueOnce(new Error('GraphQL error! 502: Bad Gateway'));
    expect(await loadIssueAttempt('acme\nFAKE', 'widgets', 42)).toBeUndefined();
    expect(warn).toHaveBeenCalledWith(
      "Pull request's issue read failed for acme FAKE/widgets#42: GraphQL error! 502: Bad Gateway",
    );
    warn.mockRestore();
  });
});

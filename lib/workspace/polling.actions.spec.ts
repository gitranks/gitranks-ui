import { beforeEach, describe, expect, it, vi } from 'vitest';

const { graphqlDirect, auth } = vi.hoisted(() => ({ graphqlDirect: vi.fn(), auth: vi.fn() }));
vi.mock('server-only', () => ({}));
// A server action's cache expiry needs a request; the actions are called here without one.
vi.mock('next/cache', async (load) => ({ ...(await load<typeof import('next/cache')>()), revalidateTag: vi.fn() }));
vi.mock('@/auth', () => ({ auth }));
vi.mock('@/lib/graphql/graphql-direct', () => ({ graphqlDirect }));

const actions = {
  ...(await import('./polling.actions')),
};

describe('readWorkspaceChanges', () => {
  const CHANGES = { version: '4.2', activity: false, changed: [] };
  const ACTIVITY = { items: [], runs: [], readAt: '2026-10-31T21:00:00.000Z' };
  const NONE = { activity: false, needsYou: false };
  const as = (githubLogin: string) => auth.mockResolvedValue({ user: { githubLogin }, expires: '2099-01-01' });
  /** Answers each read by its document's operation, so reads made side by side get their own answer. */
  const answer = (by: Record<string, unknown>) =>
    graphqlDirect.mockImplementation(async (document: { definitions: { name?: { value: string } }[] }) => {
      const name = document.definitions[0]?.name?.value ?? '';
      const value = by[name];
      if (value instanceof Error) throw value;
      return value;
    });

  beforeEach(() => {
    graphqlDirect.mockReset();
    auth.mockReset();
    as('maslianok');
  });

  it('reads what moved since the version held, and nothing more when nothing runs', async () => {
    graphqlDirect.mockResolvedValueOnce({ contributeChanges: CHANGES });

    expect(await actions.readWorkspaceChanges('3.2', NONE)).toEqual({ ok: true, data: { changes: CHANGES } });
    expect(graphqlDirect).toHaveBeenCalledTimes(1);
    expect(graphqlDirect.mock.calls[0][1]).toEqual({ since: '3.2' });
  });

  it('sends no version it could not have had from a read', async () => {
    graphqlDirect.mockResolvedValue({ contributeChanges: CHANGES });

    await actions.readWorkspaceChanges('3', NONE);
    await actions.readWorkspaceChanges({ since: '1.1' } as never, NONE);
    expect(graphqlDirect.mock.calls.map(([, variables]) => variables)).toEqual([{ since: null }, { since: null }]);
  });

  it.each([
    ['asked', { ...CHANGES }, true],
    ['running', { ...CHANGES, activity: true }, false],
    ['the list moved', { ...CHANGES, changed: ['SET'] }, false],
    ['work started or ended', { ...CHANGES, changed: ['ACTIVITY'] }, false],
  ])('reads the work in progress in the same call when %s', async (_why, changes, activity) => {
    answer({ ContributeChanges: { contributeChanges: changes }, ContributeActivity: { contributeActivity: ACTIVITY } });

    expect(await actions.readWorkspaceChanges('3.2', { activity: activity as boolean, needsYou: false })).toEqual({
      ok: true,
      data: { changes, activity: ACTIVITY },
    });
  });

  it.each([
    ['asked', { ...CHANGES }, true],
    ['an attempt moved', { ...CHANGES, changed: ['ATTEMPTS'] }, false],
    ['the settings moved', { ...CHANGES, changed: ['SETTINGS'] }, false],
  ])('reads the count of what needs the user in the same call when %s', async (_why, changes, needsYou) => {
    answer({
      ContributeChanges: { contributeChanges: changes },
      ContributeNeedsYouCount: { contributeNeedsYou: { count: 3, complete: true } },
    });

    expect(await actions.readWorkspaceChanges('3.2', { activity: false, needsYou: needsYou as boolean })).toEqual({
      ok: true,
      data: { changes, needsYou: 3 },
    });
  });

  it('answers a count the API does not give as null, and leaves out one that failed', async () => {
    const changes = { ...CHANGES, changed: ['ATTEMPTS'] };
    answer({
      ContributeChanges: { contributeChanges: changes },
      ContributeNeedsYouCount: { contributeNeedsYou: null },
    });
    expect(await actions.readWorkspaceChanges('3.2', NONE)).toEqual({ ok: true, data: { changes, needsYou: null } });

    answer({ ContributeChanges: { contributeChanges: changes }, ContributeNeedsYouCount: new Error('down') });
    expect(await actions.readWorkspaceChanges('3.2', NONE)).toEqual({ ok: true, data: { changes } });
  });

  it('reads the whole work in progress for any login; leaves the activity out when it fails', async () => {
    as('octocat');
    const changes = { ...CHANGES, activity: true, changed: ['SET'] };
    const reads = { kind: 'FIRST_READS', label: 'Reading issues from 1 of 2 repos' };
    const run = { attemptId: 'a1', phase: 'WORKING', active: true };
    const activity = { ...ACTIVITY, items: [reads], runs: [run] };
    answer({ ContributeChanges: { contributeChanges: changes }, ContributeActivity: { contributeActivity: activity } });
    expect(await actions.readWorkspaceChanges('3.2', { activity: true, needsYou: false })).toEqual({
      ok: true,
      data: { changes, activity },
    });

    answer({ ContributeChanges: { contributeChanges: changes }, ContributeActivity: new Error('down') });
    expect(await actions.readWorkspaceChanges('3.2', { activity: true, needsYou: false })).toEqual({
      ok: true,
      data: { changes },
    });
  });

  it('answers null when the API hides Contribute, and an error when it fails', async () => {
    graphqlDirect.mockResolvedValueOnce({ contributeChanges: null });
    expect(await actions.readWorkspaceChanges(null, { activity: true, needsYou: true })).toEqual({
      ok: true,
      data: null,
    });

    graphqlDirect.mockRejectedValueOnce(new Error('down'));
    expect(await actions.readWorkspaceChanges(null, NONE)).toMatchObject({ ok: false });
  });
});

describe('readNeedsYouCount', () => {
  beforeEach(() => {
    graphqlDirect.mockReset();
    auth.mockReset();
  });

  it('reads the count alone; null when the API does not give it; an error when it fails or nobody is signed in', async () => {
    auth.mockResolvedValue({ user: { githubLogin: 'octocat' }, expires: '2099-01-01' });
    graphqlDirect.mockResolvedValueOnce({ contributeNeedsYou: { count: 2, complete: false } });
    expect(await actions.readNeedsYouCount()).toEqual({ ok: true, data: 2 });
    graphqlDirect.mockResolvedValueOnce({ contributeNeedsYou: null });
    expect(await actions.readNeedsYouCount()).toEqual({ ok: true, data: null });
    graphqlDirect.mockRejectedValueOnce(new Error('down'));
    expect(await actions.readNeedsYouCount()).toMatchObject({ ok: false });
    auth.mockResolvedValue(null);
    expect(await actions.readNeedsYouCount()).toEqual({ ok: false, error: 'SIGNED_OUT' });
  });
});

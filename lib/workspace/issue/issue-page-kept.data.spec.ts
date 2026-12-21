import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
const { graphqlDirect } = vi.hoisted(() => ({ graphqlDirect: vi.fn() }));
vi.mock('@/lib/graphql/graphql-direct', () => ({ graphqlDirect }));
const contribute = vi.hoisted(() => ({ viewerLogin: vi.fn(async (): Promise<string | null> => 'octocat') }));
vi.mock('@/lib/auth/viewer', () => ({ viewerLogin: contribute.viewerLogin }));

const { ISSUE_PAGE_KEPT_TIMEOUT_MS, loadIssuePageKept } = await import('./issue-page-kept.data');
const { readIssueKept } = await import('./issue-page-kept.actions');
const { print } = await import('graphql');

beforeEach(() => {
  vi.restoreAllMocks();
  graphqlDirect.mockReset();
  contribute.viewerLogin.mockResolvedValue('octocat');
});

describe('whether the issue is kept for learners, on the page of one issue', () => {
  it('is read in an operation of its own, as the viewer, by the mask id, asking only its own field', async () => {
    graphqlDirect.mockResolvedValue({ issuePage: { keptForLearners: { until: '2026-10-28T14:30:00.000Z' } } });
    expect(await loadIssuePageKept('q7k2m9xa')).toEqual({ until: '2026-10-28T14:30:00.000Z' });
    const [document, variables, options] = graphqlDirect.mock.calls[0];
    const query = print(document);
    expect(query).toMatch(/query IssuePageKept\b/);
    expect(query.replace(/\s+/g, ' ')).toBe(
      'query IssuePageKept($id: ID!) { issuePage(id: $id) { keptForLearners { until } } }',
    );
    expect(variables).toEqual({ id: 'q7k2m9xa' });
    expect(options).toEqual({ source: 'ssr', githubLogin: 'octocat', signal: expect.any(AbortSignal) });
  });

  it('is none when not kept, signed out (nothing asked), for an id no issue has, and when the read fails', async () => {
    graphqlDirect.mockResolvedValueOnce({ issuePage: { keptForLearners: null } });
    expect(await loadIssuePageKept('q7k2m9xa')).toBeNull();
    contribute.viewerLogin.mockResolvedValueOnce(null);
    expect(await loadIssuePageKept('q7k2m9xa')).toBeNull();
    expect(graphqlDirect).toHaveBeenCalledOnce();
    graphqlDirect.mockResolvedValueOnce({ issuePage: null });
    expect(await loadIssuePageKept('q7k2m9xa')).toBeNull();
    // What an API that does not answer the field yet says.
    graphqlDirect.mockRejectedValueOnce(new Error('Cannot query field "keptForLearners" on type "IssuePage".'));
    expect(await loadIssuePageKept('q7k2m9xa')).toBeNull();
  });

  it('gives up after 3 seconds: a slow answer is none, as a failed one is', async () => {
    expect(ISSUE_PAGE_KEPT_TIMEOUT_MS).toBe(3_000);
    const clock = new AbortController();
    const timeout = vi.spyOn(AbortSignal, 'timeout').mockReturnValue(clock.signal);
    graphqlDirect.mockImplementation(
      (_document: unknown, _variables: unknown, { signal }: { signal: AbortSignal }) =>
        new Promise((_resolve, reject) => signal.addEventListener('abort', () => reject(signal.reason))),
    );
    const read = loadIssuePageKept('q7k2m9xa');
    await vi.waitFor(() => expect(graphqlDirect).toHaveBeenCalledOnce());
    expect(timeout).toHaveBeenCalledExactlyOnceWith(3_000);
    expect(graphqlDirect.mock.calls[0][2].signal).toBe(clock.signal);
    clock.abort(new DOMException('The operation timed out.', 'TimeoutError'));
    expect(await read).toBeNull();
  });

  it('is read again after a refused press, as the session user, only for a mask id', async () => {
    graphqlDirect.mockResolvedValue({ issuePage: { keptForLearners: { until: null } } });
    expect(await readIssueKept('q7k2m9xa')).toEqual({ kept: { until: null } });
    expect(graphqlDirect.mock.calls[0][2]).toEqual({
      source: 'client',
      githubLogin: 'octocat',
      signal: expect.any(AbortSignal),
    });
    expect(await readIssueKept('../x')).toBeNull();
    expect(graphqlDirect).toHaveBeenCalledOnce();
  });

  it('tells "not kept" from "could not read" when read again: a failed read is none, so the page keeps what it showed', async () => {
    graphqlDirect.mockResolvedValueOnce({ issuePage: { keptForLearners: null } });
    expect(await readIssueKept('q7k2m9xa')).toEqual({ kept: null });
    graphqlDirect.mockResolvedValueOnce({ issuePage: null });
    expect(await readIssueKept('q7k2m9xa')).toEqual({ kept: null });
    graphqlDirect.mockRejectedValueOnce(new Error('Cannot query field "keptForLearners" on type "IssuePage".'));
    expect(await readIssueKept('q7k2m9xa')).toBeNull();
    contribute.viewerLogin.mockResolvedValueOnce(null);
    expect(await readIssueKept('q7k2m9xa')).toBeNull();
  });
});

import { beforeEach, describe, expect, it, vi } from 'vitest';

const { graphqlDirect, auth } = vi.hoisted(() => ({ graphqlDirect: vi.fn(), auth: vi.fn() }));
vi.mock('server-only', () => ({}));
vi.mock('@/auth', () => ({ auth }));
vi.mock('@/lib/graphql/graphql-direct', () => ({ graphqlDirect }));

const { loadIssues } = await import('./contribute.data');
const { ContributeIssuesMaskedDocument } = await import('@/lib/workspace/contribute.documents');

describe("loadIssues: the repos' rules with the feed", () => {
  beforeEach(() => {
    graphqlDirect.mockReset();
    auth.mockReset();
    auth.mockResolvedValue({ user: { githubLogin: 'octocat' }, expires: '2099-01-01' });
  });

  const PAGE = { items: [], next: null, total: 0, computedAt: null };

  it('reads the feed with each masked form, a row without a node id keyed by its mask id', async () => {
    const items = [
      { issueId: 'I_1', masked: null },
      { issueId: null, masked: { id: 'q7k2m9xa', title: 'Tags show twice' } },
    ];
    graphqlDirect.mockResolvedValue({ contributeIssues: { ...PAGE, items } });
    expect((await loadIssues({}))?.items.map(({ issueId }) => issueId)).toEqual(['I_1', 'mask:q7k2m9xa']);
    expect(graphqlDirect.mock.calls.map(([document]) => document)).toEqual([ContributeIssuesMaskedDocument]);
  });

  it('is undefined on an outage, or an API that does not know a field it asks, asked once', async () => {
    graphqlDirect.mockRejectedValue(new Error('GraphQL error! 502: Bad Gateway'));
    expect(await loadIssues({})).toBeUndefined();
    expect(graphqlDirect).toHaveBeenCalledTimes(1);
    graphqlDirect.mockReset();
    graphqlDirect.mockRejectedValue(
      new Error('[{"message":"Cannot query field \\"masked\\" on type \\"ContributeIssue\\"."}]'),
    );
    expect(await loadIssues({})).toBeUndefined();
    expect(graphqlDirect).toHaveBeenCalledTimes(1);
  });
});

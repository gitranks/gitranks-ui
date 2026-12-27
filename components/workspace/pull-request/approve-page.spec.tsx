import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
vi.mock('./page-read', async () => {
  const { pullRequestPath } = await import('@/lib/workspace/paths');
  return {
    pagePathOf: ({ owner, repo, issue }: { owner: string; repo: string; issue: string }) =>
      pullRequestPath({ repo: `${owner}/${repo}`, issue: Number(issue) }),
    withQuery: (path: string, query: Record<string, string>) => {
      const search = new URLSearchParams(query).toString();
      return search ? `${path}?${search}` : path;
    },
  };
});
vi.mock('next/navigation', () => ({
  redirect: (to: string) => {
    throw new Error(`NEXT_REDIRECT ${to}`);
  },
}));

const { ApprovePageScreen } = await import('./approve-page');

const open = (query: Record<string, string> = {}) =>
  ApprovePageScreen({
    params: Promise.resolve({ owner: 'acme', repo: 'widgets', issue: '42' }),
    searchParams: Promise.resolve(query),
  });

describe("Approve's old address", () => {
  it("leads to the pull request's page, where Approve is drawn, with its query", async () => {
    await expect(open()).rejects.toThrow(/NEXT_REDIRECT \/my\/pull-requests\/acme\/widgets\/42$/);
    await expect(open({ resume: 'n_1' })).rejects.toThrow(
      /NEXT_REDIRECT \/my\/pull-requests\/acme\/widgets\/42\?resume=n_1$/,
    );
  });
});

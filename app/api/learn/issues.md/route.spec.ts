import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { issueRows } from '@/lib/learn/__fixtures__/issues';

/** A shared cache keeps the copy, so it is read for no one: the visitors' list, whoever is signed in. */
const m = vi.hoisted(() => ({ login: null as string | null, graphqlDirect: vi.fn() }));
vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));
vi.mock('next/server', async (load) => ({
  ...(await load<typeof import('next/server')>()),
  connection: async () => undefined,
}));
vi.mock('@/lib/auth/viewer', () => ({ viewerLogin: async () => m.login, viewerEmail: async () => undefined }));
vi.mock('@/lib/graphql/graphql-direct', () => ({ graphqlDirect: m.graphqlDirect }));
vi.mock('@/lib/learn/lesson-page.data', () => ({ loadLearnLessonPage: vi.fn(async () => null) }));
vi.mock('@/lib/learn/course.data', () => ({ loadLearnCourse: vi.fn(async () => null) }));

const { GET } = await import('./route');
const { IssuesListPublicDocument } = await import('@/lib/learn/graphql/issues.generated');

beforeEach(() => {
  m.graphqlDirect.mockReset().mockResolvedValue({ list: { rows: issueRows } });
});

const answerTo = async (login: string | null) => {
  m.login = login;
  const response = await GET(new NextRequest('https://gitranks.com/api/learn/issues.md'));
  return { status: response.status, headers: [...response.headers], text: await response.text() };
};

describe("Issues' Markdown copy", () => {
  it("reads the visitors' list alone, naming no one, and is the same with and without a signed-in visitor", async () => {
    const visitor = await answerTo(null);
    expect(visitor.status).toBe(200);
    expect(visitor.text).toContain(issueRows[0].issue.title);
    expect(await answerTo('octocat')).toEqual(visitor);
    expect(m.graphqlDirect).toHaveBeenCalledTimes(2);
    for (const [document, , options] of m.graphqlDirect.mock.calls) {
      expect(document).toBe(IssuesListPublicDocument);
      expect(options).toEqual({ source: 'ssr' });
    }
  });
});

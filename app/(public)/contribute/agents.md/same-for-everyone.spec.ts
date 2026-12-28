import { readFileSync } from 'node:fs';

import { buildSchema, type DocumentNode, execute } from 'graphql';
import { beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * A shared cache keeps the page, so it must read the same whoever asked for it first. The real operation runs here
 * against the committed schema, by an API that has more to say of the issue at the second read.
 */
const m = vi.hoisted(() => ({ login: null as string | null, asked: [] as unknown[], read: [] as unknown[] }));
vi.mock('server-only', () => ({}));
vi.mock('next/server', () => ({ connection: async () => undefined }));
vi.mock('react', async (load) => ({ ...(await load<typeof import('react')>()), cache: (read: unknown) => read }));
vi.mock('@/lib/workspace/preview-gate', () => ({
  contributeShown: async () => true,
  contributeOpen: async () => true,
}));
vi.mock('@/lib/auth/viewer', () => ({ viewerLogin: async () => m.login, viewerEmail: async () => undefined }));

const schema = buildSchema(readFileSync('types/generated/schema.graphql', 'utf8'));
const masked = {
  id: 'q7k2m9xa',
  title: 'Tags show twice in a sidebar',
  language: 'TypeScript',
  size: 'S',
  kind: 'bug',
  hints: [],
};
vi.mock('@/lib/graphql/graphql-direct', () => ({
  graphqlDirect: async (document: DocumentNode, _variables: unknown, options: { githubLogin?: string }) => {
    m.asked.push(options.githubLogin ?? null);
    const issueClass = m.asked.length > 1 ? 'SECURITY' : null;
    const { data, errors } = await execute({
      schema,
      document,
      rootValue: {
        contributeAgentPage: {
          stats: { readyIssues: 12, repos: 5, languages: [], checkedAt: '2026-10-28T12:00:00.000Z' },
          sample: { day: '2026-10-28', items: [{ testCommand: false, masked: { ...masked, issueClass } }] },
        },
      },
    });
    if (errors?.length) throw errors[0];
    m.read.push(data);
    return data;
  },
}));

const { GET } = await import('./route');

const answerTo = async (login: string | null) => {
  m.login = login;
  const response = await GET();
  return { status: response.status, headers: [...response.headers], text: await response.text() };
};

beforeEach(() => {
  m.asked.length = 0;
  m.read.length = 0;
});

describe('/contribute/agents.md, kept by a shared cache', () => {
  it('is the same with and without a signed-in visitor, and says the kind', async () => {
    const visitor = await answerTo(null);
    expect(visitor.text).toContain('- ` Tags show twice in a sidebar ` (TypeScript, bug, size S)');
    expect(await answerTo('octocat')).toEqual(visitor);
    expect(m.asked).toEqual([null, 'octocat']);
    // Nor does the page read what it would then have to leave out.
    expect(m.read[1]).toEqual(m.read[0]);
  });
});

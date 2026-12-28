import { readFileSync } from 'node:fs';

import { buildSchema, type DocumentNode, execute } from 'graphql';
import { beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * A shared cache keeps the page, so it must read the same whoever asked for it first. The real operation runs here
 * against the committed schema, by an API whose answer may differ by who asks.
 */
const m = vi.hoisted(() => ({
  login: null as string | null,
  open: true,
  issueClass: null as string | null,
  asked: [] as unknown[],
  read: [] as unknown[],
}));
vi.mock('server-only', () => ({}));
vi.mock('next/server', () => ({ connection: async () => undefined }));
vi.mock('react', async (load) => ({ ...(await load<typeof import('react')>()), cache: (read: unknown) => read }));
vi.mock('@/lib/workspace/preview-gate', () => ({
  contributeShown: async () => true,
  contributeOpen: async () => m.open,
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
    const issueClass = options.githubLogin ? 'TESTS' : m.issueClass;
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
  m.open = true;
  m.issueClass = null;
  m.asked.length = 0;
  m.read.length = 0;
});

describe('/contribute/agents.md, kept by a shared cache', () => {
  it('is the same with and without a signed-in visitor, and says the kind of an issue with no class', async () => {
    const visitor = await answerTo(null);
    expect(visitor.text).toContain('- ` Tags show twice in a sidebar ` (TypeScript, bug, size S)');
    expect(await answerTo('octocat')).toEqual(visitor);
    // The answer may differ by who asks, so a page a shared cache keeps is read with no login.
    expect(m.asked).toEqual([null, null]);
    expect(m.read[1]).toEqual(m.read[0]);
  });

  it('says the class of an issue with one, the same with and without a signed-in visitor', async () => {
    m.issueClass = 'IMPROVEMENT';
    const visitor = await answerTo(null);
    expect(visitor.text).toContain('- ` Tags show twice in a sidebar ` (TypeScript, improvement, size S)');
    expect(await answerTo('octocat')).toEqual(visitor);
  });

  it('asks with the login while the page is not open to everyone, and no shared cache keeps that answer', async () => {
    m.open = false;
    const { headers } = await answerTo('octocat');
    expect(m.asked).toEqual(['octocat']);
    expect(Object.fromEntries(headers)['cache-control']).toBe('private, no-store');
  });
});

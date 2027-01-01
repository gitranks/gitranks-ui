import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

import { type DocumentNode, print } from 'graphql';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { rejectNotAllowedGraphqlOperations } from './reject-not-allowed-graphql-operations';
import * as generated from '@/types/generated/operations';

const ROOT = join(__dirname, '../..');
const SKIPPED = new Set(['node_modules', 'types', 'public']);
/** The client itself, which defines `graphqlClient` and calls nothing. */
const CLIENT_FILE = join('lib', 'graphql', 'graphql-client.ts');

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (SKIPPED.has(entry.name) || entry.name.startsWith('.')) return [];
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.tsx?$/.test(entry.name) && !/\.spec\.tsx?$/.test(entry.name) ? [path] : [];
  });
}

/** A call written so this spec can read its document: `graphqlClient(<Name>Document`, type arguments allowed. */
const READABLE_CALL = /\bgraphqlClient\s*(?:<[^>()]*>)?\s*\(\s*(\w+Document)\b/g;

const files = sourceFiles(ROOT)
  .filter((path) => relative(ROOT, path) !== CLIENT_FILE)
  .map((path) => {
    const text = readFileSync(path, 'utf8');
    // Every use of the name outside an import line: each must be a call this spec can read.
    const uses = text.replace(/^\s*import\b[^;]*?\bfrom\s*['"][^'"]+['"];?/gm, '');
    const mentions = uses.match(/\bgraphqlClient\b/g)?.length ?? 0;
    const calls = [...text.matchAll(READABLE_CALL)].map(([, name]) => name);
    // A renamed import (`graphqlClient as request`) hides its calls: counted as a use no call matches.
    const renamed = /\bgraphqlClient\s+as\s/.test(text) ? 1 : 0;
    return { path: relative(ROOT, path), mentions: mentions + renamed, calls };
  });

/** Every document the site sends through the passthrough: each `graphqlClient(<Name>Document` in the code. */
const browserDocuments = [...new Set(files.flatMap(({ calls }) => calls))].sort();

describe('rejectNotAllowedGraphqlOperations', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    'query { user(login: "octocat") { login } }',
    'query Q($login: String!) { organization(login: $login) { login } }',
    '{ insights(skip: 0, limit: 10) { id } }',
    'query ProfileRemoved($login: String!) { profileRemoved(login: $login) }',
    'query { user(login: "octocat") { ...UserFields } } fragment UserFields on User { login }',
    'query Q($skip: Boolean!) { user(login: "octocat") @skip(if: $skip) { login } }',
    'query { user(login: "octocat") { ... on User { login } } }',
  ])('lets %s through', (query) => {
    expect(rejectNotAllowedGraphqlOperations(query)).toBe(false);
  });

  it.each([
    ['another root field', 'query { packagesGate { everyone } }'],
    ['another root field beside an allowed one', 'query { user(login: "x") { login } contribute { previewAllowed } }'],
    ['a fragment spread on the root', 'query { ...Root } fragment Root on Query { contribute { previewAllowed } }'],
    [
      'a fragment spread on the root naming only allowed fields',
      'query { ...Root } fragment Root on Query { user(login: "x") { login } }',
    ],
    ['an inline fragment on the root', 'query { ... on Query { contribute { previewAllowed } } }'],
    ['an inline fragment on the root without a type', 'query { ... { contribute { previewAllowed } } }'],
    [
      'an inline fragment on the root naming only allowed fields',
      'query { ... on Query { user(login: "x") { login } } }',
    ],
    ['two allowed root fields', 'query Q($login: String!) { organization(login: $login) { login } insights { id } }'],
    ['an alias on the root field', 'query { me: user(login: "octocat") { login } }'],
    [
      'a paged list asked twice under aliases',
      'query { user(login: "x") { a: repositories(limit: 100) { name } b: repositories(limit: 100, offset: 100) { name } } }',
    ],
    [
      'an alias inside a fragment',
      'query { user(login: "x") { ...F } } fragment F on User { a: repositories(limit: 100) { name } }',
    ],
    [
      'an alias in a fragment the query does not use',
      'query { user(login: "x") { login } } fragment F on User { a: login }',
    ],
    ['a query that is not a string', { kind: 'Document' }],
    ['one root field twice under aliases', 'query { a: user(login: "a") { login } b: user(login: "b") { login } }'],
    [
      'two operations of one allowed field each',
      'query A { user(login: "a") { login } } query B { user(login: "b") { login } }',
    ],
    ['a mutation named like an allowed field', 'mutation { user(login: "x") { login } }'],
    ['a subscription', 'subscription { user(login: "x") { login } }'],
    ['only fragments', 'fragment UserFields on User { login }'],
    ['an introspection field', 'query { __schema { types { name } } }'],
    ['an introspection field deep inside', 'query { user(login: "x") { __typename } }'],
    ['a mutation of another field', 'mutation { contributeFirstFetch }'],
    ['an empty query', ''],
  ])('refuses %s', (_name, query) => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(rejectNotAllowedGraphqlOperations(query)).toBe(true);
  });

  it('refuses a query that does not parse', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(rejectNotAllowedGraphqlOperations('query {')).toBe(true);
  });

  it('finds the documents the site sends through the passthrough', () => {
    expect(browserDocuments.length).toBeGreaterThanOrEqual(8);
  });

  it('reads every use of graphqlClient: a call with a generated document named in place, nothing else', () => {
    const unread = files.filter(({ mentions, calls }) => mentions !== calls.length).map(({ path }) => path);
    expect(unread).toEqual([]);
  });

  it.each(browserDocuments)('lets the site’s own %s through', (name) => {
    const document = (generated as unknown as Record<string, DocumentNode | undefined>)[name];
    expect(document, `${name} is not a generated document`).toBeDefined();
    expect(rejectNotAllowedGraphqlOperations(print(document as DocumentNode))).toBe(false);
  });
});

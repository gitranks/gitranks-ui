import { describe, expect, it } from 'vitest';

import {
  buildsDocuments,
  documentProblems,
  isChecked,
  outputOf,
  placementProblems,
  staleProblems,
} from './check-graphql.mjs';

describe('check-graphql: documents written by hand', () => {
  it('reads source files, not tooling, specs, fixtures, generated files or the filter of incoming queries', () => {
    expect(isChecked('lib/a/a.data.ts')).toBe(true);
    expect(isChecked('app/page.tsx')).toBe(true);
    for (const path of [
      'codegen.ts',
      'scripts/a.mjs',
      'lib/a/a.spec.ts',
      'lib/a/__fixtures__/a.ts',
      'types/generated/graphql.ts',
      'lib/a/graphql/a.generated.ts',
      'utils/reject-not-allowed-graphql-operations.ts',
      'lib/a/graphql/a.gql',
    ]) {
      expect(isChecked(path), path).toBe(false);
    }
  });

  it.each([
    ['an import of parse', "import { type DocumentNode, parse } from 'graphql';"],
    ['an import over several lines', "import {\n  parse,\n  print,\n} from 'graphql';"],
    ['a renamed parse', "import { parse as toDocument } from 'graphql/language';"],
    ['all of graphql', "import * as graphql from 'graphql';"],
    ['a dynamic import', "const { parse } = await import('graphql');"],
    ['a cast of a built value', 'const A = build(`x`) as DocumentNode<Q, V>;'],
    ['a cast through unknown', 'const A = json as unknown as DocumentNode<Q, V>;'],
    ["a helper another file exports, given the operation's text", "doc<Q>('query Held($slug: String!) { held }')"],
    ['an operation on the next line', 'doc<Q>(`\n  mutation Stop {\n    stop\n  }`)'],
    ['a shorthand of a query', 'send(`query { a }`)'],
    ['a fragment', "const A = 'fragment A on B { c }';"],
  ])('finds %s', (_name, text) => {
    expect(buildsDocuments(text)).toBe(true);
  });

  it.each([
    ['another module that exports parse', "import { parse } from 'date-fns';"],
    ['what graphql has beside parse', "import { print } from 'graphql';"],
    ['the type of a parameter', 'export const send = (document: DocumentNode<Q, V>) => print(document);'],
    ['a parameter given a wider type', 'accountEmailFor(document as DocumentNode<unknown, never>)'],
    ['prose', "// The picture under its query (`?v=1`), and 'query (x)' in words."],
    ['a generated document', "import { ADocument } from './graphql/a.generated';"],
  ])('passes %s', (_name, text) => {
    expect(buildsDocuments(text)).toBe(false);
  });

  it('fails a new file and a listed one that builds none now or is gone', () => {
    expect(documentProblems(['same.ts', 'new.ts'], ['done.ts', 'same.ts'])).toEqual([
      'new.ts: builds a GraphQL document by hand: write it in lib/<domain>/graphql/<name>.gql',
      'done.ts: listed but builds no document now, remove it from graphql-documents-ratchet.json',
    ]);
  });
});

describe('check-graphql: where a .gql file is', () => {
  it('names its output', () => {
    expect(outputOf('graphql/page-org.gql')).toBe('graphql/');
    expect(outputOf('graphql/fragments/repo.gql')).toBe('graphql/');
    expect(outputOf('lib/learn/graphql/home.gql')).toBe('lib/');
    expect(outputOf('lib/workspace/start/graphql/start.gql')).toBe('lib/');
    expect(outputOf('lib/learn/home.gql')).toBeNull();
    expect(outputOf('app/learn/graphql/home.gql')).toBeNull();
  });

  it('fails a file no output reads, a fragment that crosses, a name used twice and an operation with none', () => {
    expect(
      placementProblems({
        'app/a.gql': 'query A { a }',
        'graphql/fragments/repo.gql': 'fragment RepoFields on Repo { id }',
        'graphql/b.gql': 'query B { repo { ...LearnRepo } }',
        'lib/learn/graphql/c.gql': 'fragment LearnRepo on Repo { id } query C { repo { ...RepoFields } }',
        'lib/build/graphql/d.gql': 'query C { a } query { b }',
      }),
    ).toEqual([
      'app/a.gql: no output reads it: move it to lib/<domain>/graphql/',
      'lib/build/graphql/d.gql: operation C is declared in lib/learn/graphql/c.gql too',
      'lib/build/graphql/d.gql: has an operation with no name',
      'graphql/b.gql: spreads LearnRepo of lib/learn/graphql/c.gql: fragments do not cross between graphql/ and lib/',
      'lib/learn/graphql/c.gql: spreads RepoFields of graphql/fragments/repo.gql: fragments do not cross between graphql/ and lib/',
    ]);
  });

  it('passes a fragment of one domain spread in another', () => {
    expect(
      placementProblems({
        'lib/workspace/graphql/issue.gql': 'fragment MaskedIssue on Issue { id }',
        'lib/learn/graphql/issues.gql': 'query LearnIssues { issues { ...MaskedIssue } }',
      }),
    ).toEqual([]);
  });
});

describe('check-graphql: fresh output', () => {
  it('fails a file that is missing, differs, or whose .gql is gone', () => {
    expect(
      staleProblems(
        { 'a.generated.ts': 'a', 'b.generated.ts': 'b', 'c.generated.ts': 'c' },
        { 'a.generated.ts': 'a', 'b.generated.ts': 'old', 'd.generated.ts': 'd' },
      ),
    ).toEqual([
      'b.generated.ts: out of date, run `pnpm codegen` and commit it',
      'c.generated.ts: missing, run `pnpm codegen` and commit it',
      'd.generated.ts: its .gql file is gone, delete it',
    ]);
  });
});

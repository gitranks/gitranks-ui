import { buildSchema } from 'graphql';
import { describe, expect, it } from 'vitest';

import {
  buildsDocuments,
  documentProblems,
  isChecked,
  operationProblems,
  operationsWritten,
  outputOf,
  staleProblems,
  unusedProblems,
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
    // biome-ignore lint/suspicious/noTemplateCurlyInString: the text of a source file
    ['an operation after a comment or an interpolation', 'const A = `${CARD}\n# c\nquery Zz { nope }`;'],
    ['an operation with a directive', 'send(`query A @live { a }`)'],
    [
      'the helper of another file, whatever it is given',
      "import { doc, CARD } from './build.documents';\ndoc('{ a }')",
    ],
    ['parse exported on', "export { parse } from 'graphql';"],
    ['graphql imported whole when called', "const g = await import('graphql');"],
    ['a named value given a type', 'const A = built as DocumentNode<Q, V>;'],
  ])('finds %s', (_name, text) => {
    expect(buildsDocuments(text)).toBe(true);
  });

  it.each([
    ['another module that exports parse', "import { parse } from 'date-fns';"],
    ['what graphql has beside parse', "import { print } from 'graphql';"],
    ['the type of a parameter', 'export const send = (document: DocumentNode<Q, V>) => print(document);'],
    ['a parameter given a wider type', 'accountEmailFor(document as DocumentNode<unknown, never>)'],
    ['prose', "// The picture under its query (`?v=1`), and 'query (x)' in words."],
    ['code left in a comment', "// import { parse } from 'graphql';\n/** `query A { a }` */\n * `query { a }`"],
    ['the type of graphql', "load<typeof import('graphql')>()"],
    ['a generated document', "import { ADocument } from './graphql/a.generated';"],
  ])('passes %s', (_name, text) => {
    expect(buildsDocuments(text)).toBe(false);
  });

  it('names every operation written, built when the file loads or not', () => {
    // biome-ignore lint/suspicious/noTemplateCurlyInString: the text of a source file
    const text = "doc('query A { a }'); const later = () => doc(`${F}\n mutation B($a: Int) { b(a: $a) }`);";
    expect(operationsWritten(text)).toEqual(['A', 'B']);
  });

  it('fails a new file and a listed one that builds none now or is gone', () => {
    expect(documentProblems(['same.ts', 'new.ts'], ['done.ts', 'same.ts'])).toEqual([
      'new.ts: builds a GraphQL document by hand: write it in lib/<domain>/graphql/<name>.gql',
      'done.ts: listed but builds no document now, remove it from graphql-documents-ratchet.json',
    ]);
  });
});

/** A schema with the types the cases below read. */
const SCHEMA = buildSchema('type Query { a(n: Int): Int repo: Repo } type Repo { id: ID }');

describe('check-graphql: the .gql files', () => {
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
      operationProblems(
        {
          'app/a.gql': 'query A { a }',
          'lib/learn/graphql/a.graphql': 'query A { a }',
          'graphql/fragments/repo.gql': 'fragment RepoFields on Repo { id }',
          'graphql/b.gql': 'query B { repo { ...LearnRepo } }',
          'lib/learn/graphql/c.gql': 'fragment LearnRepo on Repo { id } query C { repo { ...RepoFields } }',
          'lib/build/graphql/d.gql': 'query C { a } query { a }',
        },
        SCHEMA,
      ),
    ).toEqual([
      'app/a.gql: no output reads it: move it to lib/<domain>/graphql/<name>.gql',
      'lib/learn/graphql/a.graphql: no output reads it: move it to lib/<domain>/graphql/<name>.gql',
      'lib/build/graphql/d.gql: operation C is declared in lib/learn/graphql/c.gql too',
      'lib/build/graphql/d.gql: has an operation with no name',
      'graphql/b.gql: spreads LearnRepo of lib/learn/graphql/c.gql: fragments do not cross between graphql/ and lib/',
      'lib/learn/graphql/c.gql: spreads RepoFields of graphql/fragments/repo.gql: fragments do not cross between graphql/ and lib/',
    ]);
  });

  it('passes a fragment of the shared folder in a product, and fails one of another product', () => {
    const issue = 'fragment RepoFields on Repo { id } query Own { repo { ...RepoFields } }';
    const borrower = { 'lib/learn/graphql/issues.gql': 'query LearnIssues { repo { ...RepoFields } }' };
    expect(operationProblems({ 'lib/workspace/graphql/issue.gql': issue, ...borrower }, SCHEMA)).toEqual([]);
    expect(operationProblems({ 'lib/contribute/graphql/issue.gql': issue, ...borrower }, SCHEMA)).toEqual([
      'lib/learn/graphql/issues.gql: spreads RepoFields of lib/contribute/graphql/issue.gql, a product folder it may not import (check-workspace-imports)',
    ]);
  });

  it('fails what the schema refuses, the rules codegen skips included, and names the file, the line and the operation', () => {
    const text = 'query A($unused: Int) {\n  a\n  nope\n  repo @nope {\n    id\n  }\n}\nfragment F on Repo { id }';
    expect(operationProblems({ 'lib/a/graphql/a.gql': text }, SCHEMA).sort()).toEqual([
      'lib/a/graphql/a.gql:1, A: Variable "$unused" is never used in operation "A".',
      'lib/a/graphql/a.gql:3, A: Cannot query field "nope" on type "Query".',
      'lib/a/graphql/a.gql:4, A: Unknown directive "@nope".',
      'lib/a/graphql/a.gql:8, F: Fragment "F" is never used.',
    ]);
  });

  it('names the line alone of a definition with no name', () => {
    expect(operationProblems({ 'lib/a/graphql/a.gql': 'schema { query: Query }' }, SCHEMA)).toEqual([
      expect.stringMatching(/^lib\/a\/graphql\/a\.gql:1: /),
    ]);
  });

  it('names a file that does not parse', () => {
    expect(operationProblems({ 'lib/a/graphql/a.gql': 'query A {' }, SCHEMA)).toEqual([
      expect.stringContaining('lib/a/graphql/a.gql: Syntax Error'),
    ]);
  });
});

describe('check-graphql: fresh output', () => {
  it('fails a file that is missing, differs, or that codegen does not write', () => {
    expect(
      staleProblems(
        { 'a.generated.ts': 'a', 'b.generated.ts': 'b', 'c.generated.ts': 'c' },
        { 'a.generated.ts': 'a', 'b.generated.ts': 'old', 'd.generated.ts': 'd' },
      ),
    ).toEqual([
      'b.generated.ts: out of date, run `pnpm codegen` and commit it',
      'c.generated.ts: missing, run `pnpm codegen` and commit it',
      'd.generated.ts: codegen does not write it, delete it',
    ]);
  });

  it('fails a document no code names, and a listed one that is used or gone', () => {
    const written = { 'a.generated.ts': 'export const ADocument = {};\nexport const BDocument = {};\n' };
    expect(unusedProblems(written, ['ask(ADocument)'], [])).toEqual([
      'a.generated.ts: no code imports BDocument: delete its operation',
    ]);
    expect(unusedProblems(written, ['ask(ADocument)'], ['BDocument'])).toEqual([]);
    expect(unusedProblems(written, ['ask(ADocument)'], ['ADocument', 'BDocument'])).toEqual([
      'ADocument: listed as unused but used or gone, remove it from UNUSED_TODAY',
    ]);
  });
});

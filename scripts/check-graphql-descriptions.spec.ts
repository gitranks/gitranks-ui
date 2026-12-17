import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { descriptionsIn, problemsIn, SNAPSHOT } from './check-graphql-descriptions.mjs';

describe('check-graphql-descriptions', () => {
  it('finds block and single-line descriptions on types, fields, arguments and enum values', () => {
    const text = [
      '"""A type"""',
      'type Query {',
      '  "a field"',
      '  user(',
      '    """an argument"""',
      '    login: String!',
      '  ): String',
      '}',
      'enum Color {',
      '  "a value"',
      '  RED',
      '}',
      '"a scalar" scalar DateTime',
    ].join('\n');

    expect(descriptionsIn(text)).toEqual([
      { line: 1, column: 1, of: 'Query' },
      { line: 3, column: 3, of: 'user' },
      { line: 5, column: 5, of: 'login' },
      { line: 10, column: 3, of: 'RED' },
      { line: 13, column: 1, of: 'DateTime' },
    ]);
  });

  it('passes a schema without descriptions; comments and deprecation reasons are not descriptions', () => {
    const text = '# a comment\ntype Query {\n  old: String @deprecated(reason: "gone")\n}\n';

    expect(problemsIn('schema.graphql', text)).toEqual([]);
  });

  it('names the file, line and column of each description', () => {
    expect(problemsIn('schema.graphql', 'type Query {\n  "a field"\n  user: String\n}')).toEqual([
      'schema.graphql:2:3 holds a description (of user)',
    ]);
  });

  it('fails on text that is not a schema', () => {
    expect(() => descriptionsIn('type Query {')).toThrow();
  });

  it('holds for the committed snapshot', () => {
    const text = readFileSync(fileURLToPath(new URL(`../${SNAPSHOT}`, import.meta.url)), 'utf8');

    expect(problemsIn(SNAPSHOT, text)).toEqual([]);
  });
});

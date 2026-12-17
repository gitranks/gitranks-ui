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
      { line: 1, column: 1, what: 'description', of: 'Query' },
      { line: 3, column: 3, what: 'description', of: 'user' },
      { line: 5, column: 5, what: 'description', of: 'login' },
      { line: 10, column: 3, what: 'description', of: 'RED' },
      { line: 13, column: 1, what: 'description', of: 'DateTime' },
    ]);
  });

  it('finds the reason of a deprecated field, argument, input field and enum value', () => {
    const text = [
      'type Query {',
      '  old(arg: Int @deprecated(reason: "an argument")): String @deprecated(reason: "a field")',
      '}',
      'input Filter {',
      '  x: Int @deprecated(reason: "an input field")',
      '}',
      'enum Color {',
      '  RED @deprecated(reason: "a value")',
      '}',
    ].join('\n');

    expect(descriptionsIn(text)).toEqual([
      { line: 2, column: 60, what: 'deprecation reason', of: 'old' },
      { line: 2, column: 16, what: 'deprecation reason', of: 'arg' },
      { line: 5, column: 10, what: 'deprecation reason', of: 'x' },
      { line: 8, column: 7, what: 'deprecation reason', of: 'RED' },
    ]);
  });

  it('passes a bare deprecation, string default values, comments and a schema without descriptions', () => {
    const text = ['# a comment', 'type Query {', '  old(sort: String = "stars desc"): String @deprecated', '}'].join(
      '\n',
    );

    expect(problemsIn('schema.graphql', text)).toEqual([]);
  });

  it('names the file, line and column of each description and deprecation reason', () => {
    expect(
      problemsIn('schema.graphql', 'type Query {\n  "a field"\n  user: String @deprecated(reason: "gone")\n}'),
    ).toEqual([
      'schema.graphql:2:3 holds a description (of user)',
      'schema.graphql:3:16 holds a deprecation reason (of user)',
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

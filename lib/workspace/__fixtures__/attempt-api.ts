import { readFileSync } from 'node:fs';

import {
  buildSchema,
  type DocumentNode,
  executeSync,
  type GraphQLFieldResolver,
  type GraphQLFormattedError,
  type GraphQLOutputType,
  isEnumType,
  isListType,
  isNonNullType,
} from 'graphql';

import type { ContributeAttemptDetail } from '@/lib/workspace/contribute.types';

/**
 * The API over a fixture: the committed schema runs the page's own operations, so a spec reads what the API would
 * answer, each field once and by its name, and a field that fails nulls what the schema says it nulls.
 */

const schema = buildSchema(readFileSync('types/generated/schema.graphql', 'utf8'));

/** What a field that may not be null answers when the fixture does not hold it. */
function emptyOf(type: GraphQLOutputType): unknown {
  if (!isNonNullType(type)) return null;
  const inner = type.ofType;
  if (isListType(inner)) return [];
  if (isEnumType(inner)) return inner.getValues()[0].value;
  return { Boolean: false, Int: 0, Float: 0, String: '', ID: '' }[String(inner)] ?? {};
}

const resolverOf =
  (failing: ReadonlySet<string>): GraphQLFieldResolver<Record<string, unknown>, unknown> =>
  (source, _args, _context, { fieldName, returnType, path }) => {
    const names: (string | number)[] = [];
    for (let at: typeof path | undefined = path; at; at = at.prev) names.unshift(at.key);
    if (failing.has(names.join('.'))) throw new Error('refused');
    return source[fieldName] === undefined ? emptyOf(returnType) : source[fieldName];
  };

/** An operation's answer for the attempt; `failing`: the paths under `contributeAttempt` whose field fails. */
export function answerOf(
  document: DocumentNode,
  attempt: Partial<ContributeAttemptDetail> | null,
  failing: readonly string[] = [],
): { data: Record<string, unknown> | null; errors: readonly GraphQLFormattedError[] } {
  const { data, errors = [] } = executeSync({
    schema,
    document,
    rootValue: { contributeAttempt: attempt },
    variableValues: { id: attempt?.attemptId ?? 'A_1' },
    fieldResolver: resolverOf(new Set(failing.map((path) => `contributeAttempt.${path}`))),
  });
  return JSON.parse(JSON.stringify({ data: data ?? null, errors: errors.map((error) => error.toJSON()) }));
}

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { buildSchema, type DocumentNode, Kind, parse, validate } from 'graphql';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import { buildsDocuments, operationsWritten } from './check-graphql.mjs';

/**
 * Every document still built by hand in code, checked against the committed schema: the `.gql` files are checked by
 * codegen, and these are not until they become `.gql` files too. "Every document": each one `graphql`'s `parse` builds
 * when a file on `scripts/graphql-documents-ratchet.json` loads, so it need not be exported. It goes with the last file
 * on that list.
 */

const parsed = vi.hoisted(() => ({ documents: [] as DocumentNode[] }));
vi.mock('graphql', async (load) => {
  const graphql = await load<typeof import('graphql')>();
  return {
    ...graphql,
    parse: (...args: Parameters<typeof graphql.parse>) => {
      const document = graphql.parse(...args);
      parsed.documents.push(document);
      return document;
    },
  };
});
// What the modules that build documents import beside them, and that needs a request or a server.
vi.mock('server-only', () => ({}));
vi.mock('@/auth', () => ({ auth: vi.fn() }));

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const textOf = (path: string) => readFileSync(`${ROOT}/${path}`, 'utf8');

const listed: string[] = JSON.parse(textOf('scripts/graphql-documents-ratchet.json'));

const IMPORTS_PARSE = /import\s*\{[^}]*\bparse\b[^}]*\}\s*from\s*['"]graphql['"]/;

const operationsOf = (document: DocumentNode) =>
  document.definitions.flatMap((node) =>
    node.kind === Kind.OPERATION_DEFINITION ? [node.name?.value ?? '(unnamed)'] : [],
  );

/** Documents the API would refuse today, as `<operation>: <message>`. The list only shrinks. */
const KNOWN_DRIFT: string[] = [];

describe('the documents still built by hand', () => {
  let documents: DocumentNode[] = [];

  beforeAll(async () => {
    await Promise.all(listed.map((path) => import(`${ROOT}/${path}`)));
    documents = [...parsed.documents];
  }, 60_000);

  it('are all read: every operation a listed file writes was built', () => {
    const built = new Set(documents.flatMap(operationsOf));
    for (const path of listed) {
      const written = operationsWritten(textOf(path));
      expect(
        written.filter((name) => !built.has(name)),
        path,
      ).toEqual([]);
      // `build.documents.ts` and the like hold only what the documents beside them share.
      if (!written.length) expect(buildsDocuments(textOf(path)), path).toBe(true);
    }
    // A listed file may only give a `.gql` document its hand-written type: it writes no operation and builds none.
    const builders = listed.filter((path) => IMPORTS_PARSE.test(textOf(path)));
    expect(documents.length).toBeGreaterThanOrEqual(builders.length);
  });

  it('are valid against the committed schema', () => {
    const schema = buildSchema(textOf('types/generated/schema.graphql'));
    const found = documents.flatMap((document) =>
      validate(schema, document).map((error) => `${operationsOf(document).join(', ')}: ${error.message}`),
    );
    expect([...new Set(found)].sort()).toEqual(KNOWN_DRIFT);
  });

  it('would fail on a field the schema does not have', () => {
    const errors = validate(buildSchema('type Query { a: Int }'), parse('query Q { a b }'));
    expect(errors.map((error) => error.message)).toEqual([expect.stringContaining('Cannot query field "b"')]);
  });
});

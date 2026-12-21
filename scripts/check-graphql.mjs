// The site's GraphQL operations are `.gql` files, checked against the committed schema and typed from it by codegen.
// Three rules:
//
// 1. Generated output is fresh. Codegen runs here from the committed schema (`types/generated/schema.graphql`) without
//    writing anything, and every file it would write must be on disk with the same text: what is in `types/generated/`
//    and one `<name>.generated.ts` beside each `lib/<domain>/graphql/<name>.gql`. A generated file codegen no longer
//    writes fails too, and so does a generated `*Document` no code imports.
// 2. A `.gql` file is under `graphql/` or in `lib/<domain>/graphql/` and is valid against the schema by every rule of
//    GraphQL (codegen skips some: an unused variable, an unknown directive). No fragment crosses between the two folders
//    (each has its own output) or between product folders that may not import each other, and no two files declare an
//    operation or a fragment of the same name.
// 3. No document is written by hand in code. The files that still build one are listed in
//    `scripts/graphql-documents-ratchet.json`; the list only shrinks: a file that builds none any more fails until it
//    is removed. `scripts/check-graphql-documents.spec.ts` (in `pnpm test`) validates what the listed files build.
//
// Run: `node scripts/check-graphql.mjs` (in `pnpm lint`); `--list` prints today's files that build documents as JSON.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildSchema, concatAST, Kind, parse, Source, validate, visit } from 'graphql';

import { crosses } from './check-workspace-imports.mjs';

const SOURCE = /\.(?:ts|tsx|mts|cts|js|jsx|mjs|cjs)$/;
/** Tooling, specs, fixtures and generated files. */
const EXEMPT =
  /(?:^codegen\.ts$|^scripts\/|^guides\/|\.spec\.|(?:^|\/)__fixtures__\/|\.fixtures\.|^types\/generated\/|\.generated\.ts$)/;
/** Parses the queries browsers send, not documents of the site's own. */
const PARSES_INCOMING = 'utils/reject-not-allowed-graphql-operations.ts';

/** Whether a tracked path is a source file rule 3 reads. */
export const isChecked = (path) => SOURCE.test(path) && !EXEMPT.test(path) && path !== PARSES_INCOMING;

/** An operation with a name, written in a text: its name is the first group. */
const OPERATION = /\b(?:query|mutation|subscription)\s+([A-Za-z_]\w*)\s*(?:\(\s*\$\w+\s*:|@\w+|\{)/g;

const BUILDS = [
  // `parse` taken from graphql, or graphql whole, by an import, a re-export, a dynamic import or a require.
  /\b(?:import|export)\s*\{[^}]*\bparse\b[^}]*\}\s*from\s*['"]graphql(?:\/[^'"]*)?['"]/,
  /\b(?:import|export)\s*\*\s*(?:as\s+\w+\s+)?from\s*['"]graphql(?:\/[^'"]*)?['"]/,
  /(?<!typeof\s)\b(?:import|require)\(\s*['"]graphql(?:\/[^'"]*)?['"]/,
  /['"](?:graphql-tag|@apollo\/client)['"]/,
  // The helper of another file that builds documents: both are named `doc`.
  /\bimport\s*\{[^}]*\bdoc\b[^}]*\}/,
  // A value given a document's type; `<unknown, never>` only widens a document a function was handed.
  /\bas\s+DocumentNode<(?!unknown,\s*never>)/,
  // An operation or a fragment written in a string.
  OPERATION,
  /['"`]\s*(?:query|mutation|subscription)\s*\{/,
  /\bfragment\s+[A-Za-z_]\w*\s+on\s+[A-Za-z_]\w*\s*[{@]/,
];

/** The text without the lines that are comments whole: prose and code left in a comment build nothing. */
const withoutComments = (text) => text.replace(/^[ \t]*(?:\/\/|\*(?!\/)|\/\*(?!.*\*\/[ \t]*\S)).*$/gm, '');

/** Whether a source text builds a GraphQL document by hand. */
export function buildsDocuments(text) {
  const code = withoutComments(text);
  return BUILDS.some((pattern) => code.search(pattern) >= 0);
}

/** The names of the operations a source text writes, whether it builds them when it loads or only when called. */
export const operationsWritten = (text) => [...withoutComments(text).matchAll(OPERATION)].map((match) => match[1]);

/** The problems of rule 3: a file that builds documents and is not listed, a listed one that builds none or is gone. */
export function documentProblems(builders, ratchet) {
  const problems = [];
  for (const file of builders) {
    if (!ratchet.includes(file)) {
      problems.push(`${file}: builds a GraphQL document by hand: write it in lib/<domain>/graphql/<name>.gql`);
    }
  }
  for (const file of ratchet) {
    if (!builders.includes(file)) {
      problems.push(`${file}: listed but builds no document now, remove it from graphql-documents-ratchet.json`);
    }
  }
  return problems;
}

/** The committed schema, from the repository root. */
const SNAPSHOT = 'types/generated/schema.graphql';

/** Which output a `.gql` file generates into: `graphql/` (one file), `lib` (one beside each), or null for neither. */
export function outputOf(path) {
  if (/^graphql\/.*\.gql$/.test(path)) return 'graphql/';
  return /^lib\/(?:[^/]+\/)+graphql\/[^/]+\.gql$/.test(path) ? 'lib/' : null;
}

/** The problems of rule 2, from the `.gql` files as `{ [path]: text }` and the schema they are asked of. */
export function operationProblems(files, schema) {
  const problems = [];
  const declared = new Map();
  const spreads = [];
  const documents = { 'graphql/': [], 'lib/': [] };
  for (const [path, text] of Object.entries(files)) {
    const output = outputOf(path);
    if (!output) {
      problems.push(`${path}: no output reads it: move it to lib/<domain>/graphql/<name>.gql`);
      continue;
    }
    let document;
    try {
      document = parse(new Source(text, path));
    } catch (error) {
      problems.push(`${path}: ${error.message}`);
      continue;
    }
    documents[output].push(document);
    visit(document, {
      enter(node) {
        if (node.kind === Kind.FRAGMENT_SPREAD) spreads.push({ path, name: node.name.value });
        if (node.kind !== Kind.FRAGMENT_DEFINITION && node.kind !== Kind.OPERATION_DEFINITION) return;
        if (!node.name) {
          problems.push(`${path}: has an operation with no name`);
          return;
        }
        const what = `${node.kind === Kind.FRAGMENT_DEFINITION ? 'fragment' : 'operation'} ${node.name.value}`;
        const other = declared.get(what);
        if (other) problems.push(`${path}: ${what} is declared in ${other} too`);
        else declared.set(what, path);
      },
    });
  }
  for (const { path, name } of spreads) {
    const home = declared.get(`fragment ${name}`);
    if (!home) continue;
    if (outputOf(home) !== outputOf(path)) {
      problems.push(`${path}: spreads ${name} of ${home}: fragments do not cross between graphql/ and lib/`);
    } else if (crosses(path, home)) {
      problems.push(`${path}: spreads ${name} of ${home}, a product folder it may not import (check-workspace-imports)`);
    }
  }
  // Only once the files are in order: a file left out above would make its fragments unknown here.
  if (problems.length) return problems;
  for (const group of Object.values(documents)) {
    if (!group.length) continue;
    const whole = concatAST(group);
    for (const error of validate(schema, whole, undefined, { maxErrors: 1000 })) {
      const at = error.nodes?.[0]?.loc;
      // The operation or the fragment it is in, whose name a reader looks for.
      const within = whole.definitions.find(
        ({ loc }) => at && loc.source === at.source && loc.start <= at.start && at.end <= loc.end,
      );
      const where = at ? `${at.source.name}:${at.startToken.line}${within?.name ? `, ${within.name.value}` : ''}` : 'operations';
      problems.push(`${where}: ${error.message}`);
    }
  }
  return problems;
}

/** Generated documents no code imports. The list only shrinks: delete the operation, then its entry. */
export const UNUSED_TODAY = ['ProfileIdByLoginDocument'];

/** The problems of the documents codegen writes: one no source text names, and a listed one that is used or gone. */
export function unusedProblems(written, sources, allowed = UNUSED_TODAY) {
  const names = new Set(sources.flatMap((text) => text.match(/\b\w+Document\b/g) ?? []));
  const unused = Object.entries(written).flatMap(([path, text]) =>
    [...text.matchAll(/^export const (\w+Document) =/gm)]
      .filter(([, name]) => !names.has(name))
      .map(([, name]) => ({ path, name })),
  );
  return [
    ...unused
      .filter(({ name }) => !allowed.includes(name))
      .map(({ path, name }) => `${path}: no code imports ${name}: delete its operation`),
    ...allowed
      .filter((name) => !unused.some((found) => found.name === name))
      .map((name) => `${name}: listed as unused but used or gone, remove it from UNUSED_TODAY`),
  ];
}

/**
 * The problems of rule 1: a file codegen writes that is missing or differs, and a generated file on disk codegen no
 * longer writes. Both sides are `{ [path]: text }`.
 */
export function staleProblems(written, onDisk) {
  const problems = [];
  for (const [path, text] of Object.entries(written)) {
    if (onDisk[path] === undefined) problems.push(`${path}: missing, run \`pnpm codegen\` and commit it`);
    else if (onDisk[path] !== text) problems.push(`${path}: out of date, run \`pnpm codegen\` and commit it`);
  }
  for (const path of Object.keys(onDisk)) {
    if (written[path] === undefined) problems.push(`${path}: codegen does not write it, delete it`);
  }
  return problems;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.chdir(fileURLToPath(new URL('..', import.meta.url)));
  // Untracked files count too, so a new one is checked before it is committed; one deleted from the working tree is gone.
  const tracked = execFileSync(
    'git',
    ['ls-files', '-z', '--deduplicate', '--cached', '--others', '--exclude-standard'],
    { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
  )
    .split('\0')
    .filter((file) => file && existsSync(file));
  // Line ends as codegen writes them, for a checkout that turned them into CRLF.
  const read = (files) =>
    Object.fromEntries(files.map((file) => [file, readFileSync(file, 'utf8').replaceAll('\r\n', '\n')]));

  const builders = tracked.filter((file) => isChecked(file) && buildsDocuments(readFileSync(file, 'utf8'))).sort();
  if (process.argv.includes('--list')) {
    console.log(JSON.stringify(builders, null, 2));
    process.exit(0);
  }
  const ratchet = JSON.parse(readFileSync('scripts/graphql-documents-ratchet.json', 'utf8'));
  const operations = tracked.filter((file) => /\.(?:gql|graphql)$/.test(file) && !file.startsWith('types/generated/'));
  const invalid = operationProblems(read(operations), buildSchema(readFileSync(SNAPSHOT, 'utf8')));
  const problems = [...documentProblems(builders, ratchet), ...invalid];

  // The committed snapshot, whatever schema the shell points codegen at.
  delete process.env.CODEGEN_SCHEMA;
  const { generate, loadContext } = await import('@graphql-codegen/cli');
  let count = 0;
  try {
    const context = await loadContext('codegen.ts');
    context.updateConfig({ silent: true, errorsOnly: true });
    const outputs = await generate(context, false);
    const written = Object.fromEntries(
      outputs.map(({ filename, content }) => [relative('.', resolve(filename)).replaceAll('\\', '/'), content]),
    );
    count = outputs.length;
    const generated = tracked.filter((file) => /^types\/generated\/|\.generated\.ts$/.test(file));
    const production = tracked.filter((file) => isChecked(file) && !file.startsWith('design/'));
    problems.push(
      ...staleProblems(written, read(generated)),
      ...unusedProblems(written, Object.values(read(production))),
    );
  } catch (error) {
    // An operation the schema refuses is named above.
    if (!invalid.length) problems.push(`codegen failed: ${error instanceof Error ? error.message : error}`);
  }

  for (const problem of problems) console.error(`check-graphql: ${problem}`);
  console.log(`check-graphql: ${count} generated files, ${ratchet.length} files listed still building documents by hand`);
  process.exit(problems.length ? 1 : 0);
}

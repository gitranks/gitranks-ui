// The site's GraphQL operations are `.gql` files, checked against the committed schema and typed from it by codegen.
// Three rules:
//
// 1. Generated output is fresh. Codegen runs here from the committed schema (`types/generated/schema.graphql`) without
//    writing anything, and every file it would write must be on disk with the same bytes: `types/generated/graphql.ts`,
//    the schema itself and one `<name>.generated.ts` beside each `lib/<domain>/graphql/<name>.gql`. A generated file
//    whose `.gql` is gone fails too. An operation the schema refuses fails codegen, so it fails here.
// 2. A `.gql` file is under `graphql/` or in `lib/<domain>/graphql/`, no fragment crosses between the two (each has its
//    own output), and no two files declare an operation or a fragment of the same name.
// 3. No document is written by hand in code. The files that still build one are listed in
//    `scripts/graphql-documents-ratchet.json`; the list only shrinks: a file that builds none any more fails until it
//    is removed. `scripts/check-graphql-documents.spec.ts` (in `pnpm test`) validates what the listed files build.
//
// Run: `node scripts/check-graphql.mjs` (in `pnpm lint`); `--list` prints today's files that build documents as JSON.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { Kind, parse, visit } from 'graphql';

const SOURCE = /\.(?:ts|tsx|mts|cts|js|jsx|mjs|cjs)$/;
/** Tooling, specs, fixtures and generated files. */
const EXEMPT =
  /(?:^codegen\.ts$|^scripts\/|^guides\/|\.spec\.|(?:^|\/)__fixtures__\/|\.fixtures\.|^types\/generated\/|\.generated\.ts$)/;
/** Parses the queries browsers send, not documents of the site's own. */
const PARSES_INCOMING = 'utils/reject-not-allowed-graphql-operations.ts';

/** Whether a tracked path is a source file rule 3 reads. */
export const isChecked = (path) => SOURCE.test(path) && !EXEMPT.test(path) && path !== PARSES_INCOMING;

const BUILDS = [
  // `parse` taken from graphql, alone or with everything else, by an import, a dynamic import or a require.
  /\bimport\s*\{[^}]*\bparse\b[^}]*\}\s*from\s*['"]graphql(?:\/[^'"]*)?['"]/,
  /\bimport\s+\*\s+as\s+\w+\s+from\s*['"]graphql(?:\/[^'"]*)?['"]/,
  /\{[^}]*\bparse\b[^}]*\}\s*=\s*(?:await\s+import|require)\(\s*['"]graphql(?:\/[^'"]*)?['"]/,
  /['"](?:graphql-tag|@apollo\/client)['"]/,
  // A built value given a document's type; `document as DocumentNode<…>` of a parameter builds nothing.
  /(?:[)}`]|\bas\s+(?:unknown|any))\s*as\s+DocumentNode</,
  // An operation or a fragment written in a string, for a helper another file exports.
  /['"`]\s*(?:query|mutation|subscription)\b\s*(?:[A-Za-z_]\w*\s*)?(?:\([^)]*\$|\{)/,
  /['"`]\s*fragment\s+[A-Za-z_]\w*\s+on\s/,
];

/** Whether a source text builds a GraphQL document by hand. */
export const buildsDocuments = (text) => BUILDS.some((pattern) => pattern.test(text));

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

/** Which output a `.gql` file generates into: `graphql/` (one file), `lib` (one beside each), or null for neither. */
export function outputOf(path) {
  if (/^graphql\/.*\.gql$/.test(path)) return 'graphql/';
  return /^lib\/(?:[^/]+\/)+graphql\/[^/]+\.gql$/.test(path) ? 'lib/' : null;
}

/** The problems of rule 2, from the `.gql` files as `{ [path]: text }`. */
export function placementProblems(files) {
  const problems = [];
  const declared = new Map();
  const spreads = [];
  for (const [path, text] of Object.entries(files)) {
    if (!outputOf(path)) {
      problems.push(`${path}: no output reads it: move it to lib/<domain>/graphql/`);
      continue;
    }
    visit(parse(text), {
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
    if (home && outputOf(home) !== outputOf(path)) {
      problems.push(`${path}: spreads ${name} of ${home}: fragments do not cross between graphql/ and lib/`);
    }
  }
  return problems;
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
    if (written[path] === undefined) problems.push(`${path}: its .gql file is gone, delete it`);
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
  const problems = [
    ...documentProblems(builders, ratchet),
    ...placementProblems(read(tracked.filter((file) => file.endsWith('.gql')))),
  ];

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
    const generated = tracked.filter((file) => file.endsWith('.generated.ts') || written[file] !== undefined);
    problems.push(...staleProblems(written, read(generated)));
  } catch (error) {
    problems.push(`codegen failed: ${error instanceof Error ? error.message : error}`);
  }

  for (const problem of problems) console.error(`check-graphql: ${problem}`);
  console.log(`check-graphql: ${count} generated files, ${ratchet.length} files listed still building documents by hand`);
  process.exit(problems.length ? 1 : 0);
}

// A server file may import a component from a `'use client'` file, and nothing else: the server build turns every
// value such a file exports into a client reference, a stand-in that renders the component on the client. A string
// read from it is not the string, and a function called from it throws. The specs do not model that boundary, so they
// pass where the page breaks. This check walks the imports a server render follows, from every entry of `app/` (a
// page, a layout, a route, …) and the root `proxy.ts` and `instrumentation.ts`, and stops at each `'use client'`
// file. It flags a value imported from one, or re-exported from one, unless it is a component: the default export, or
// a PascalCase name declared as a function, a class or a call (`memo(…)`, `forwardRef(…)`, `dynamic(…)`) or not
// declared in the file itself. A type import is fine. Imports of packages, and `import()` in a body, are not followed.
//
// `node scripts/check-client-values.mjs [root]` checks the checkout at `root`, this one by default.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join, posix, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

import { filesUnder, isClient, langOf } from './check-prerender-reads.mjs';

/** The file names Next.js renders or answers from under `app/`, without the extension. */
const ENTRY_NAMES = new Set([
  'page',
  'layout',
  'template',
  'default',
  'loading',
  'error',
  'global-error',
  'not-found',
  'global-not-found',
  'forbidden',
  'unauthorized',
  'route',
  'opengraph-image',
  'twitter-image',
  'icon',
  'apple-icon',
  'sitemap',
  'robots',
  'manifest',
]);

/** The root files Next.js runs on the server. */
const ROOT_ENTRIES = ['proxy', 'middleware', 'instrumentation'];

const CODE = /\.[cm]?[jt]sx?$/;
const EXTENSIONS = ['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.mts', '.cts'];

/** Whether a path (from the root, with `/`) is an entry of `app/`: a page, a layout, a route, …, not a spec. */
export const isEntry = (path) => {
  if (!path.startsWith('app/') || !CODE.test(path) || /\.(?:spec|test)\.[cm]?[jt]sx?$/.test(path)) return false;
  return ENTRY_NAMES.has(posix.basename(path).replace(CODE, ''));
};

/**
 * The file an import names, as a path from the root, or null for a package or a file that is not code. `@/` is the
 * root (`tsconfig.json`'s one alias); `exists` says whether a path from the root is a file.
 */
export function resolveImport(from, specifier, exists) {
  let base;
  if (specifier.startsWith('@/')) base = specifier.slice(2);
  else if (specifier.startsWith('./') || specifier.startsWith('../')) {
    base = posix.normalize(posix.join(posix.dirname(from), specifier));
  } else return null;
  const candidates = [
    ...(CODE.test(base) ? [base] : []),
    ...EXTENSIONS.map((extension) => `${base}${extension}`),
    ...EXTENSIONS.map((extension) => `${base}/index${extension}`),
  ];
  return candidates.find((candidate) => exists(candidate)) ?? null;
}

/** The name an import or export specifier gives, as written (`imported`, `local`, `exported`). */
const nameOf = (node) => node.name ?? node.value;

/**
 * What a program takes from other files at run time, statement by statement: `{ source, start, names }` with the
 * names imported or re-exported (`default` for a default import), `'*'` for a namespace import or an `export *`.
 * Type imports and type re-exports are left out.
 */
export function importsOf(program) {
  const imports = [];
  for (const statement of program.body) {
    const { type } = statement;
    if (type === 'ImportDeclaration') {
      if (statement.importKind === 'type') continue;
      const names = statement.specifiers
        .filter((specifier) => specifier.importKind !== 'type')
        .map((specifier) =>
          specifier.type === 'ImportDefaultSpecifier'
            ? 'default'
            : specifier.type === 'ImportNamespaceSpecifier'
              ? '*'
              : nameOf(specifier.imported),
        );
      // A side-effect import (`import './x'`) runs the file and takes no value: its file is still followed.
      imports.push({ source: statement.source.value, start: statement.start, names });
    } else if (type === 'ExportNamedDeclaration' && statement.source) {
      if (statement.exportKind === 'type') continue;
      const names = statement.specifiers
        .filter((specifier) => specifier.exportKind !== 'type')
        .map((specifier) => nameOf(specifier.local));
      imports.push({ source: statement.source.value, start: statement.start, names });
    } else if (type === 'ExportAllDeclaration') {
      if (statement.exportKind === 'type') continue;
      imports.push({ source: statement.source.value, start: statement.start, names: ['*'] });
    }
  }
  return imports;
}

/** Expressions that only wrap another: parentheses and type assertions. */
const WRAPPERS = new Set([
  'ParenthesizedExpression',
  'TSAsExpression',
  'TSSatisfiesExpression',
  'TSNonNullExpression',
  'TSTypeAssertion',
]);

const unwrap = (node) => (node && WRAPPERS.has(node.type) ? unwrap(node.expression) : node);

/** Whether a declaration's value is one a component is made as: a function, a class or a call (`memo(…)`). */
const isComponentShape = (node) =>
  ['ArrowFunctionExpression', 'FunctionExpression', 'ClassExpression', 'CallExpression'].includes(unwrap(node)?.type);

/** A top-level declaration of `name` in a program: a function, a class or a variable's value; undefined when none. */
function declarationOf(program, name) {
  for (const statement of program.body) {
    const declaration = statement.type === 'ExportNamedDeclaration' ? statement.declaration : statement;
    if (!declaration) continue;
    if (
      (declaration.type === 'FunctionDeclaration' || declaration.type === 'ClassDeclaration') &&
      declaration.id?.name === name
    ) {
      return declaration;
    }
    if (declaration.type === 'VariableDeclaration') {
      const found = declaration.declarations.find((item) => item.id.type === 'Identifier' && item.id.name === name);
      if (found) return found.init ?? null;
    }
  }
  return undefined;
}

/** The local name a program exports `name` under (`export { local as name }`), or `name` itself. */
function localOf(program, name) {
  for (const statement of program.body) {
    if (statement.type !== 'ExportNamedDeclaration' || statement.source) continue;
    const specifier = statement.specifiers.find((item) => nameOf(item.exported) === name);
    if (specifier) return nameOf(specifier.local);
  }
  return name;
}

const PASCAL_CASE = /^[A-Z](?=.*[a-z])[A-Za-z0-9]*$/;

/**
 * Whether the export `name` of a `'use client'` program is a component, which a server file may render: the default
 * export, or a PascalCase name declared as a function, a class or a call, or not declared in the file itself (a
 * re-export from another file).
 */
export function isComponentExport(program, name) {
  if (name === 'default') return true;
  if (!PASCAL_CASE.test(name)) return false;
  const declaration = declarationOf(program, localOf(program, name));
  if (declaration === undefined) return true;
  if (declaration?.type === 'FunctionDeclaration' || declaration?.type === 'ClassDeclaration') return true;
  return isComponentShape(declaration);
}

/** The line (from 1) of an offset in a source. */
const lineOf = (source, offset) => source.slice(0, offset).split('\n').length;

const FIX =
  "on the server it is a client reference, not the value. Fix: move it to a file without 'use client' (under lib/) and import it from there";

/**
 * The problems of the server files reached from `entries`, as `<file>:<line>: \`<name>\` comes from <file>, a 'use
 * client' file; …`. `read` gives a file's source by its path from the root, `exists` whether that path is a file, and
 * `parse` takes a source and a language and gives an ESTree program.
 */
export function problemsOf(entries, { read, exists, parse }) {
  const programs = new Map();
  const programOf = (file) => {
    if (!programs.has(file)) {
      const source = read(file);
      programs.set(file, { source, program: parse(source, { lang: langOf(file) }) });
    }
    return programs.get(file);
  };

  const problems = [];
  const seen = new Set();
  const queue = [...entries];
  while (queue.length) {
    const file = queue.shift();
    if (seen.has(file)) continue;
    seen.add(file);
    const { source, program } = programOf(file);
    if (isClient(program)) continue;
    for (const { source: specifier, start, names } of importsOf(program)) {
      const target = resolveImport(file, specifier, exists);
      if (!target) continue;
      const imported = programOf(target).program;
      if (!isClient(imported)) {
        queue.push(target);
        continue;
      }
      for (const name of names) {
        if (name !== '*' && isComponentExport(imported, name)) continue;
        const what = name === '*' ? 'everything' : `\`${name}\``;
        problems.push(`${file}:${lineOf(source, start)}: ${what} comes from ${target}, a 'use client' file; ${FIX}.`);
      }
    }
  }
  return { problems, files: seen.size };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { parseAst } = await import('vitest/node');
  const here = fileURLToPath(new URL('..', import.meta.url));
  const root = relative(process.cwd(), process.argv[2] ?? here) || '.';
  const entries = [
    ...filesUnder(root, 'app').filter(isEntry),
    ...ROOT_ENTRIES.flatMap((name) => EXTENSIONS.map((extension) => `${name}${extension}`)).filter((path) =>
      existsSync(join(root, path)),
    ),
  ];
  const { problems, files } = problemsOf(entries, {
    read: (path) => readFileSync(join(root, path), 'utf8'),
    exists: (path) => statSync(join(root, path), { throwIfNoEntry: false })?.isFile() ?? false,
    parse: parseAst,
  });
  for (const problem of problems) console.error(`check-client-values: ${problem}`);
  console.log(
    `check-client-values: ${entries.length} entries, ${files} files, ${problems.length} values from 'use client' files`,
  );
  if (problems.length) process.exit(1);
}


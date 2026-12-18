// A server file may import a component from a `'use client'` file, and nothing else: the server build turns every
// value such a file exports into a client reference, a stand-in that renders the component on the client. A string
// read from it is not the string, and a function called from it throws. The specs do not model that boundary, so they
// pass where the page breaks. This check walks the imports a server render follows, from every entry of `app/` (a
// page, a layout, a route, …) and the root `proxy.ts` and `instrumentation.ts`, through `import('…')` too, and stops
// at each `'use client'` file. It flags a value imported from one, or re-exported from one, unless it is a component:
// a PascalCase name (or the default export) declared as a function, a class, a component call (`memo`, `forwardRef`,
// `dynamic`, `lazy`, `createContext`) or a PascalCase member (`Primitive.Root`), followed through re-exports and
// imports to where it is declared. A type import is fine; a namespace import or `export *` of a client file is
// flagged. Imports of packages are not followed.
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
const EXTENSIONS = ['.tsx', '.ts', '.jsx', '.js', '.mjs', '.cjs', '.mts', '.cts'];

/** Whether a path (from the root, with `/`) is an entry of `app/`: a page, a layout, a route, …, not a spec. */
export const isEntry = (path) => {
  if (!path.startsWith('app/') || !CODE.test(path) || /\.(?:spec|test)\.[cm]?[jt]sx?$/.test(path)) return false;
  return ENTRY_NAMES.has(posix.basename(path).replace(CODE, ''));
};

/** A TS file a JS-extension specifier names under `moduleResolution: bundler` (`./a.js` → `./a.ts`). */
const TS_FOR_JS = { '.js': ['.ts', '.tsx'], '.jsx': ['.tsx'], '.mjs': ['.mts'], '.cjs': ['.cts'] };

/**
 * The file an import names, as a path from the root, or null for a package or a file that is not code. `@/` is the
 * root (`tsconfig.json`'s one alias); `exists` says whether a path from the root is a file. Tried in Next.js's order:
 * the path as written, `.tsx` before `.ts`, then a JS extension's TS file, then the folder's index.
 */
export function resolveImport(from, specifier, exists) {
  let base;
  if (specifier.startsWith('@/')) base = specifier.slice(2);
  else if (specifier === '.' || specifier === '..' || specifier.startsWith('./') || specifier.startsWith('../')) {
    base = posix.normalize(posix.join(posix.dirname(from), specifier));
  } else return null;
  const jsExtension = /\.[cm]?jsx?$/.exec(base)?.[0];
  const candidates = [
    ...(CODE.test(base) ? [base] : []),
    ...EXTENSIONS.map((extension) => `${base}${extension}`),
    ...(jsExtension ? TS_FOR_JS[jsExtension].map((extension) => base.slice(0, -jsExtension.length) + extension) : []),
    ...EXTENSIONS.map((extension) => `${base}/index${extension}`),
  ];
  return candidates.find((candidate) => exists(candidate)) ?? null;
}

/** The name an import or export specifier gives, as written (`imported`, `local`, `exported`). */
const nameOf = (node) => node.name ?? node.value;

/** The `import('…')` calls anywhere in a program whose source is written as a string. */
function dynamicImportsOf(program) {
  const found = [];
  const visit = (node) => {
    if (node.type === 'ImportExpression' && node.source.type === 'Literal' && typeof node.source.value === 'string') {
      found.push({ source: node.source.value, start: node.start, names: [], dynamic: true });
    }
    for (const [key, value] of Object.entries(node)) {
      if (key === 'parent') continue;
      for (const child of Array.isArray(value) ? value : [value]) {
        if (child && typeof child === 'object' && typeof child.type === 'string') visit(child);
      }
    }
  };
  visit(program);
  return found;
}

/**
 * What a program takes from other files at run time: `{ source, start, names }` with the names imported or
 * re-exported (`default` for a default import), `'*'` for a namespace import or an `export *`; an `import('…')` comes
 * last with no names and `dynamic: true`. Type imports and type re-exports are left out.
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
  return [...imports, ...dynamicImportsOf(program)];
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

/** The calls a component is made with, by the name called (`memo`, `React.memo`). */
const COMPONENT_CALLS = new Set(['memo', 'forwardRef', 'dynamic', 'lazy', 'createContext']);

const PASCAL_CASE = /^[A-Z](?=.*[a-z])[A-Za-z0-9]*$/;

/** The name a call is made through, its last part (`React.memo` → `memo`); null when not a plain name. */
const calleeOf = (node) => {
  const callee = unwrap(node);
  if (callee?.type === 'Identifier') return callee.name;
  if (callee?.type === 'MemberExpression' && !callee.computed) return callee.property.name;
  return null;
};

/**
 * Where a program's top-level `name` comes from: `{ node }` for a function, a class, an enum, a namespace or a
 * variable's value (`node: null` for a variable with none); `{ from, imported }` for an import; null when the program
 * does not declare it.
 */
function bindingOf(program, name) {
  for (const statement of program.body) {
    if (statement.type === 'ImportDeclaration') {
      const specifier = statement.specifiers.find((item) => item.local.name === name);
      if (!specifier) continue;
      const imported =
        specifier.type === 'ImportDefaultSpecifier'
          ? 'default'
          : specifier.type === 'ImportNamespaceSpecifier'
            ? '*'
            : nameOf(specifier.imported);
      return { from: statement.source.value, imported };
    }
    const declaration = statement.type === 'ExportNamedDeclaration' ? statement.declaration : statement;
    if (!declaration) continue;
    if (
      ['FunctionDeclaration', 'ClassDeclaration', 'TSEnumDeclaration', 'TSModuleDeclaration'].includes(
        declaration.type,
      ) &&
      nameOf(declaration.id ?? {}) === name
    ) {
      return { node: declaration };
    }
    if (declaration.type === 'VariableDeclaration') {
      const found = declaration.declarations.find((item) => item.id.type === 'Identifier' && item.id.name === name);
      if (found) return { node: found.init ?? null };
    }
  }
  return null;
}

/**
 * Whether the export `name` of `file` (a `'use client'` file, or one it re-exports from) is a component, which a
 * server file may render: a PascalCase name (or the default export) declared as a function, a class, a component call
 * (`memo`, `forwardRef`, `dynamic`, `lazy`, `createContext`), a PascalCase member (`Primitive.Root`) or another name
 * that is one. A re-export or an import is followed to the file that declares it; a name from a package is taken as
 * declared. `ctx` holds `programOf(file)` and `resolve(from, specifier)`.
 */
export function isComponentExport(file, name, ctx, seen = new Set()) {
  const key = `${file}#${name}`;
  if (seen.has(key)) return false;
  seen.add(key);
  if (name !== 'default' && !PASCAL_CASE.test(name)) return false;
  const { program } = ctx.programOf(file);

  for (const statement of program.body) {
    if (statement.type === 'ExportDefaultDeclaration' && name === 'default') {
      return isComponentValue(file, program, statement.declaration, ctx, seen);
    }
    if (statement.type !== 'ExportNamedDeclaration') continue;
    const specifier = statement.specifiers.find((item) => nameOf(item.exported) === name);
    if (!specifier) continue;
    const local = nameOf(specifier.local);
    if (statement.source) return isImportedComponent(file, statement.source.value, local, ctx, seen);
    return isComponentBinding(file, program, local, ctx, seen);
  }
  if (name !== 'default' && bindingOf(program, name)) return isComponentBinding(file, program, name, ctx, seen);
  // Not exported here by name: through an `export * from`, if any of them has it.
  return program.body.some(
    (statement) =>
      statement.type === 'ExportAllDeclaration' &&
      !statement.exported &&
      isImportedComponent(file, statement.source.value, name, ctx, seen),
  );
}

/** Whether `name` imported from `specifier` into `file` is a component; one from a package is taken as one. */
function isImportedComponent(file, specifier, name, ctx, seen) {
  if (name === '*') return false;
  const target = ctx.resolve(file, specifier);
  if (!target) return name === 'default' || PASCAL_CASE.test(name);
  return isComponentExport(target, name, ctx, seen);
}

/** Whether a program's top-level `name` is a component. */
function isComponentBinding(file, program, name, ctx, seen) {
  const binding = bindingOf(program, name);
  if (!binding) return false;
  if (binding.from) return isImportedComponent(file, binding.from, binding.imported, ctx, seen);
  return isComponentValue(file, program, binding.node, ctx, seen);
}

/** Whether a declaration or an expression makes a component. */
function isComponentValue(file, program, node, ctx, seen) {
  const value = unwrap(node);
  if (!value) return false;
  switch (value.type) {
    case 'FunctionDeclaration':
    case 'ClassDeclaration':
    case 'ArrowFunctionExpression':
    case 'FunctionExpression':
    case 'ClassExpression':
      return true;
    case 'CallExpression':
      return COMPONENT_CALLS.has(calleeOf(value.callee));
    case 'MemberExpression':
      return !value.computed && PASCAL_CASE.test(value.property.name ?? '');
    case 'Identifier':
      return isComponentBinding(file, program, value.name, ctx, seen);
    default:
      return false;
  }
}

/** The line (from 1) of an offset in a source. */
const lineOf = (source, offset) => source.slice(0, offset).split('\n').length;

const FIX =
  "on the server it is a client reference, not the value. Fix: move it to a file without 'use client' (under lib/) and import it from there";

/**
 * The problems of the server files reached from `entries`, as `<file>:<line>: \`<name>\` comes from <file>, a 'use
 * client' file; …`, and the number of files walked. `read` gives a file's source by its path from the root, `exists`
 * whether that path is a file, and `parse` takes a source and a language and gives an ESTree program. An `import()`
 * of a server file is followed; one of a client file takes nothing yet (`dynamic(() => import(…))` renders it).
 */
export function problemsOf(entries, { read, exists, parse }) {
  const programs = new Map();
  const ctx = {
    programOf: (file) => {
      if (!programs.has(file)) {
        const source = read(file);
        programs.set(file, { source, program: parse(source, { lang: langOf(file) }) });
      }
      return programs.get(file);
    },
    resolve: (from, specifier) => resolveImport(from, specifier, exists),
  };

  const problems = [];
  const seen = new Set();
  const queue = [...entries];
  while (queue.length) {
    const file = queue.shift();
    if (seen.has(file)) continue;
    seen.add(file);
    const { source, program } = ctx.programOf(file);
    if (isClient(program)) continue;
    for (const { source: specifier, start, names, dynamic } of importsOf(program)) {
      const target = ctx.resolve(file, specifier);
      if (!target) continue;
      if (!isClient(ctx.programOf(target).program)) {
        queue.push(target);
        continue;
      }
      if (dynamic) continue;
      for (const name of names) {
        if (name !== '*' && isComponentExport(target, name, ctx)) continue;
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


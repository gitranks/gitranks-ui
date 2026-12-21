// A `'use client'` file exports components and hooks, and nothing else that runs: any other function it exports is pure
// logic, which belongs in `lib/<domain>`, where a server file and a spec can call it without the client's code. This
// check reads every `'use client'` file and flags each exported function that is neither a component (a PascalCase
// name) nor a hook (`useX`): one written there, one made by `fn.bind()` or by a call given a function
// (`debounce(() => …)`), an object or a list that holds one, and one re-exported from another file (`export *` too).
// Left alone: types, constants that hold no function or only components and hooks, classes, and the result of any other
// call (`createStore()`, `debounce(save)`), whose kind only its types say. Not seen: a function read off an object
// (`helpers.rowOf`), one a spread brings, a whole module exported under a name (`export * as rows`), and a `let` given
// its function later. And one kind of function stays with its hook: in a hook's own module (a `.ts` file, so one without
// markup, that exports a hook where it is written), a function that reads, fills or clears what the hook keeps for the
// page: a top-level `let`, or a `Map`, `Set` or `WeakMap` created empty (one created full is a constant), that both of
// them use, themselves or through the file's own functions.
// `components/ui` is not checked, nor are design screens, scripts, types, specs and fixtures.
//
// `node scripts/check-client-exports.mjs [--list]`; `--list` prints the findings as Markdown and never fails.
import { execFileSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { resolveImport } from './check-client-values.mjs';
import { isClient, langOf } from './check-prerender-reads.mjs';

/** A component (`Row`, not `ROW_LABELS`) or a hook, by its name. */
const MAY_EXPORT = /^(?:[A-Z](?![A-Z0-9_]+$)|use[A-Z0-9])/;

/** Whether a file is checked, by its path from the root. */
export const isChecked = (path) =>
  /\.[jt]sx?$/.test(path) &&
  !/\.(?:spec|test)\.|\.fixtures\.|\/__fixtures__\//.test(path) &&
  !/^(?:components\/ui|design|scripts|types)\//.test(path);

/** Calls that take a function and give a component. */
const MAKES_COMPONENT = new Set(['memo', 'forwardRef', 'lazy', 'dynamic']);
const FUNCTIONS = new Set(['FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression']);
const WRAPPERS = new Set(['ParenthesizedExpression', 'TSAsExpression', 'TSSatisfiesExpression', 'TSNonNullExpression']);
const unwrap = (node) => (node && WRAPPERS.has(node.type) ? unwrap(node.expression) : node);
const nameOf = (node) => node.name ?? node.value;

/** Whether an expression is a function, or holds one a caller can call. `named(name)` answers for a name. */
function holdsFunction(node, named) {
  const value = unwrap(node);
  const inner = (item) => holdsFunction(item, named);
  if (!value) return false;
  if (FUNCTIONS.has(value.type)) return true;
  if (value.type === 'Identifier') return !MAY_EXPORT.test(value.name) && named(value.name);
  if (value.type === 'ConditionalExpression') return inner(value.consequent) || inner(value.alternate);
  if (value.type === 'LogicalExpression') return inner(value.left) || inner(value.right);
  if (value.type === 'ObjectExpression') return value.properties.some((item) => item.type === 'Property' && inner(item.value));
  if (value.type === 'ArrayExpression') return value.elements.some((item) => item && item.type !== 'SpreadElement' && inner(item));
  if (value.type === 'CallExpression') {
    if (MAKES_COMPONENT.has(nameOf(value.callee.property ?? value.callee))) return false;
    if (value.callee.type === 'MemberExpression' && nameOf(value.callee.property) === 'bind') return true;
    // `names.map((name) => …)` gives a list, not the function it was given; a plain call (`debounce(fn)`) gives one back.
    return value.callee.type === 'Identifier' && value.arguments.some((item) => FUNCTIONS.has(unwrap(item)?.type));
  }
  return false;
}

/** Whether a program's top-level `name` is a function here, or in the file it is imported from. */
function isFunction(file, name, ctx, seen = new Set()) {
  if (seen.has(`${file}#${name}`)) return false;
  seen.add(`${file}#${name}`);
  const program = ctx.programOf(file);
  const here = (other) => isFunction(file, other, ctx, seen);
  const from = (specifier, imported) => {
    const target = ctx.resolve(file, specifier);
    return target ? isFunction(target, imported, ctx, seen) : false;
  };
  for (const statement of program.body) {
    if (statement.type === 'ImportDeclaration') {
      const specifier = statement.specifiers.find((item) => item.local.name === name);
      if (!specifier) continue;
      if (specifier.type === 'ImportNamespaceSpecifier') return false;
      return from(statement.source.value, specifier.imported ? nameOf(specifier.imported) : 'default');
    }
    if (statement.type === 'ExportDefaultDeclaration') {
      const { declaration } = statement;
      if (name === 'default' || declaration.id?.name === name) return holdsFunction(declaration, here);
      continue;
    }
    if (statement.type === 'ExportNamedDeclaration' && !statement.declaration) {
      const specifier = statement.specifiers.find((item) => nameOf(item.exported) === name);
      if (specifier && statement.source) return from(statement.source.value, nameOf(specifier.local));
      if (specifier && nameOf(specifier.local) !== name) return here(nameOf(specifier.local));
      continue;
    }
    const declaration = statement.type === 'ExportNamedDeclaration' ? statement.declaration : statement;
    if (declaration?.type === 'FunctionDeclaration' && declaration.id?.name === name) return true;
    if (declaration?.type !== 'VariableDeclaration') continue;
    const found = declaration.declarations.find((item) => item.id.type === 'Identifier' && item.id.name === name);
    if (found) return holdsFunction(found.init, here);
    // `export const { start, stop } = timer`: what comes out of a pattern is taken for a function.
    if (declaration.declarations.some((item) => namesIn(item.id).includes(name))) return true;
  }
  return program.body.some((item) => item.type === 'ExportAllDeclaration' && !item.exported && name !== 'default' && from(item.source.value, name));
}

/** The names a declared pattern binds. */
function namesIn(pattern) {
  if (!pattern) return [];
  if (pattern.type === 'Identifier') return [pattern.name];
  if (pattern.type === 'AssignmentPattern') return namesIn(pattern.left);
  if (pattern.type === 'RestElement') return namesIn(pattern.argument);
  if (pattern.type === 'ObjectPattern') return pattern.properties.flatMap((item) => namesIn(item.value ?? item));
  return pattern.type === 'ArrayPattern' ? pattern.elements.flatMap(namesIn) : [];
}

/** The name of a default export where it is declared; a component wrapped in a call (`memo(Row)`) keeps its name. */
function defaultNameOf(node) {
  const value = unwrap(node);
  if (value.type === 'Identifier') return value.name;
  if (value.type === 'CallExpression' && value.arguments.length) return defaultNameOf(value.arguments[0]);
  return value.id?.name ?? 'default';
}

/**
 * What a file exports at run time (not types), as `{ name, local, start }`: `local` is the name it has where it is
 * declared, by which `export { LearnError as default }` is judged.
 */
function exportsOf(file, ctx, seen = new Set()) {
  if (seen.has(file)) return [];
  seen.add(file);
  return ctx.programOf(file).body.flatMap((statement) => {
    const { start } = statement;
    if (statement.exportKind === 'type') return [];
    if (statement.type === 'ExportDefaultDeclaration') {
      const { declaration } = statement;
      return [{ name: 'default', local: defaultNameOf(declaration), start }];
    }
    if (statement.type === 'ExportAllDeclaration') {
      const target = statement.exported ? null : ctx.resolve(file, statement.source.value);
      return target ? exportsOf(target, ctx, seen).filter(({ name }) => name !== 'default').map((item) => ({ ...item, start })) : [];
    }
    if (statement.type !== 'ExportNamedDeclaration') return [];
    const { declaration } = statement;
    if (declaration?.type === 'FunctionDeclaration') return [{ name: declaration.id.name, local: declaration.id.name, start }];
    if (declaration?.type === 'VariableDeclaration') {
      return declaration.declarations.flatMap((item) => namesIn(item.id).map((name) => ({ name, local: name, start: item.start })));
    }
    return statement.specifiers
      .filter((item) => item.exportKind !== 'type')
      .map((item) => {
        const name = nameOf(item.exported);
        const local = name === 'default' ? nameOf(item.local) : name;
        // `export { default } from './row'` is judged by the name the default has in its own file.
        const target = local === 'default' && statement.source ? ctx.resolve(file, statement.source.value) : null;
        const there = target ? exportsOf(target, ctx, seen).find((other) => other.name === 'default') : null;
        return { name, local: there?.local ?? local, start: item.start };
      });
  });
}

const KEEPERS = new Set(['Map', 'Set', 'WeakMap']);
/** The parts of a node that hold types only. */
const TYPES = new Set(['typeAnnotation', 'typeParameters', 'typeArguments', 'returnType']);

/** The names a node uses, less those it declares itself (a parameter named like the file's variable hides it). */
function namesUsed(node) {
  const used = new Set();
  const own = new Set();
  const walk = (item) => {
    if (!item || typeof item !== 'object') return;
    if (Array.isArray(item)) return item.forEach(walk);
    if (item.type === 'Identifier') used.add(item.name);
    if (FUNCTIONS.has(item.type)) (item.params.items ?? item.params).flatMap(namesIn).forEach((name) => own.add(name));
    if (item.type === 'VariableDeclarator') namesIn(item.id).forEach((name) => own.add(name));
    for (const [childKey, child] of Object.entries(item)) {
      if (TYPES.has(childKey)) continue;
      // `a.name` and `{ name: 1 }` use no `name`.
      if (!item.computed && ((item.type === 'MemberExpression' && childKey === 'property') || (item.type === 'Property' && childKey === 'key'))) continue;
      walk(child);
    }
  };
  walk(node);
  return [...used].filter((name) => !own.has(name));
}

/** Whether an exported function of a hook's own module works on what the hook keeps there. */
function sharesHookState(file, name, program) {
  if (!/\.[jt]s$/.test(file)) return false;
  const code = new Map();
  const state = new Set();
  const exported = new Set();
  for (const statement of program.body) {
    const declaration = statement.type === 'ExportNamedDeclaration' ? statement.declaration : statement;
    const add = (id, node) => {
      code.set(id, node);
      if (statement !== declaration) exported.add(id);
    };
    if (declaration?.type === 'FunctionDeclaration') add(declaration.id.name, { ...declaration, id: null });
    if (declaration?.type !== 'VariableDeclaration') continue;
    for (const { id, init } of declaration.declarations) {
      if (id.type !== 'Identifier') continue;
      const value = unwrap(init);
      if (declaration.kind === 'let' || (value?.type === 'NewExpression' && KEEPERS.has(value.callee.name) && !value.arguments.length)) state.add(id.name);
      else add(id.name, init);
    }
  }
  const stateOf = (start) => {
    const seen = new Set([start]);
    for (const id of seen) for (const used of code.has(id) ? namesUsed(code.get(id)) : []) seen.add(used);
    return [...seen].filter((id) => state.has(id));
  };
  const mine = stateOf(name);
  return [...exported].some((id) => /^use[A-Z0-9]/.test(id) && stateOf(id).some((kept) => mine.includes(kept)));
}

/** The exported functions of `files` that are neither a component nor a hook, as `{ file, line, name }`. */
export function problemsOf(files, { read, exists, parse }) {
  const programs = new Map();
  const ctx = {
    programOf: (file) => {
      if (!programs.has(file)) programs.set(file, parse(read(file), { lang: langOf(file) }));
      return programs.get(file);
    },
    resolve: (from, specifier) => resolveImport(from, specifier, exists),
  };
  let client = 0;
  const problems = [];
  for (const file of files) {
    // The directive is one of the first lines: a file without the words is not parsed.
    if (!/['"]use client['"]/.test(read(file))) continue;
    const program = ctx.programOf(file);
    if (!isClient(program)) continue;
    client += 1;
    for (const { name, local, start } of exportsOf(file, ctx)) {
      if (MAY_EXPORT.test(local) || !isFunction(file, name, ctx) || sharesHookState(file, local, program)) continue;
      problems.push({ file, line: read(file).slice(0, start).split('\n').length, name: local });
    }
  }
  return { problems, client };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { parseAst } = await import('vitest/node');
  const root = fileURLToPath(new URL('..', import.meta.url));
  process.chdir(root);
  const listed = execFileSync('git', ['-c', 'core.quotepath=off', 'ls-files', '-z'], { encoding: 'utf8', maxBuffer: 1 << 28 });
  const isFile = (path) => statSync(path, { throwIfNoEntry: false })?.isFile() ?? false;
  const files = listed.split('\0').filter((path) => path && isChecked(path) && isFile(path));
  const sources = new Map();
  const read = (path) => {
    if (!sources.has(path)) sources.set(path, readFileSync(path, 'utf8'));
    return sources.get(path);
  };
  const { problems, client } = problemsOf(files, { read, exists: isFile, parse: parseAst });
  const count = `${client} 'use client' files, ${problems.length} exported functions that are no component and no hook, in ${new Set(problems.map(({ file }) => file)).size} files`;
  if (process.argv.includes('--list')) {
    const byFile = Map.groupBy(problems, ({ file }) => file);
    console.log(`# ${count}\n`);
    for (const [file, found] of byFile) console.log(`- \`${file}\`: ${found.map(({ name, line }) => `\`${name}\` (${line})`).join(', ')}`);
  } else {
    for (const { file, line, name } of problems) {
      console.error(
        `check-client-exports: ${file}:${line}: \`${name}\` is a function a 'use client' file exports, and no component or hook; move it to lib/<domain> (or its only route's utils/), or drop \`export\` when only this file uses it`,
      );
    }
    console.log(`check-client-exports: ${count}`);
    if (problems.length) process.exit(1);
  }
}

// Every environment variable is read in one place: `lib/env.ts` (server names, behind `server-only`) or
// `lib/env.public.ts` (`NEXT_PUBLIC_*` names, safe on the client); all other code reads those modules. Exempt: the
// tooling files (`next.config.ts`, `codegen.ts`, `scripts/`, and `lib/figma/download-icons.ts`, compiled and run on its
// own), specs, which set the environment they test, and `NODE_ENV` and `NEXT_PHASE`, which Next needs read as literals
// where they are used. Files that read the environment today and cannot move yet are listed in
// `scripts/process-env-ratchet.json` with the names they read (`*` for a read by a computed name or of the whole
// environment): a listed file may stop reading a name, never start one; a PR that drops a name removes it from the list,
// and one that drops the last removes the file's entry. The check fails until it does, so the list only shrinks.
// Run: `node scripts/check-process-env.mjs` (in `pnpm lint`); `--list` prints today's reads outside the modules as JSON.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const SOURCE = /\.(?:ts|tsx|mts|cts|js|jsx|mjs|cjs)$/;
const EXEMPT =
  /(?:^lib\/env(?:\.public)?\.ts$|^next\.config\.ts$|^codegen\.ts$|^scripts\/|^guides\/|^lib\/figma\/download-icons\.ts$|(?:^|\/)vitest\.config\.mts$|^postcss\.config\.mjs$|^design\/setup\.tsx$|\.spec\.|(?:^|\/)__fixtures__\/|^types\/generated\/)/;

/** Whether a tracked path is a source file the check reads. */
export const isChecked = (path) => SOURCE.test(path) && !EXEMPT.test(path);

/** Names Next needs read as literals where they are used. */
const LITERAL = new Set(['NODE_ENV', 'NEXT_PHASE']);

/**
 * The names a text reads from the environment, sorted: `process.env.NAME` (also `process?.env`, `process['env']`) by
 * name, and `*` for any other read (a computed name, the whole environment, `env` taken from `process` or
 * `node:process`). `NODE_ENV` and `NEXT_PHASE` are left out.
 */
export function namesOf(text) {
  const names = new Set();
  const access = /\bprocess\s*(?:\?\.|\.|\[\s*['"`])\s*env\b(?:['"`]\s*\])?(\s*\??\.\s*([A-Za-z_$][\w$]*))?/g;
  for (const match of text.matchAll(access)) {
    const name = match[2];
    if (name === undefined) names.add('*');
    else if (!LITERAL.has(name)) names.add(name);
  }
  if (/\{[^}]*\benv\b[^}]*\}\s*=\s*(?:globalThis\.)?process\b/.test(text)) names.add('*');
  if (/\bimport\s*\{[^}]*\benv\b[^}]*\}\s*from\s*['"](?:node:)?process['"]/.test(text)) names.add('*');
  return [...names].sort();
}

/**
 * The problems: a file that reads the environment and is not listed, a listed file that reads a name not on its list,
 * one that no longer reads a listed name, or one that reads nothing now.
 */
export function problemsOf(names, ratchet) {
  const problems = [];
  for (const [file, read] of Object.entries(names)) {
    if (read.length === 0) continue;
    const listed = ratchet[file];
    if (listed === undefined) {
      problems.push(`${file}: reads ${read.join(', ')} from process.env: read it through lib/env.ts or lib/env.public.ts`);
      continue;
    }
    const added = read.filter((name) => !listed.includes(name));
    if (added.length) problems.push(`${file}: reads ${added.join(', ')} from process.env, not listed: read it through lib/env.ts`);
  }
  for (const [file, listed] of Object.entries(ratchet)) {
    const read = names[file] ?? [];
    if (read.length === 0) problems.push(`${file}: listed but reads nothing now, remove it from process-env-ratchet.json`);
    else {
      const dropped = listed.filter((name) => !read.includes(name));
      if (dropped.length) problems.push(`${file}: no longer reads ${dropped.join(', ')}: remove it from process-env-ratchet.json`);
    }
  }
  return problems;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = relative(process.cwd(), fileURLToPath(new URL('..', import.meta.url))) || '.';
  // A tracked file deleted from the working tree but not yet staged is gone for the check too.
  const files = execFileSync('git', ['ls-files', '-z', '--deduplicate'], { cwd: root, encoding: 'utf8' })
    .split('\0')
    .filter((file) => isChecked(file) && existsSync(join(root, file)));
  const names = Object.fromEntries(files.map((file) => [file, namesOf(readFileSync(join(root, file), 'utf8'))]));
  if (process.argv.includes('--list')) {
    const reading = Object.entries(names)
      .filter(([, read]) => read.length > 0)
      .sort(([a], [b]) => a.localeCompare(b));
    console.log(JSON.stringify(Object.fromEntries(reading), null, 2));
    process.exit(0);
  }
  const ratchet = JSON.parse(readFileSync(new URL('./process-env-ratchet.json', import.meta.url), 'utf8'));
  const problems = problemsOf(names, ratchet);
  for (const problem of problems) console.error(`check-process-env: ${problem}`);
  console.log(`check-process-env: ${files.length} files, ${Object.keys(ratchet).length} listed still reading process.env`);
  if (problems.length) process.exit(1);
}

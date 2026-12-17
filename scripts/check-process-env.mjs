// Every environment variable is read in one place: `lib/env.ts` (server names, behind `server-only`) or
// `lib/env.public.ts` (`NEXT_PUBLIC_*` names, safe on the client); all other code reads those modules. Exempt: the
// tooling files (`next.config.ts`, `codegen.ts`, `scripts/`, and `lib/figma/download-icons.ts`, compiled and run on its
// own), specs, which set the environment they test, and `NODE_ENV` and `NEXT_PHASE`, which Next needs read as literals
// where they are used. Files that read the environment today and cannot move yet are listed in
// `scripts/process-env-ratchet.json` with their number of reads as a ceiling: a listed file may drop reads, never add
// one; a PR that drops reads lowers its ceiling, and one that drops the last removes its entry. The check fails until
// it does, so the list only shrinks.
// Run: `node scripts/check-process-env.mjs` (in `pnpm lint`); `--list` prints today's reads outside the modules as JSON.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const SOURCE = /\.(?:ts|tsx|mts|cts|js|jsx|mjs|cjs)$/;
const EXEMPT =
  /(?:^lib\/env(?:\.public)?\.ts$|^next\.config\.ts$|^codegen\.ts$|^scripts\/|^lib\/figma\/download-icons\.ts$|\.spec\.|(?:^|\/)__fixtures__\/|^types\/generated\/)/;

/** Whether a tracked path is a source file the check reads. */
export const isChecked = (path) => SOURCE.test(path) && !EXEMPT.test(path);

/** Reads of the environment in a text: every `process.env` but `process.env.NODE_ENV` and `process.env.NEXT_PHASE`. */
export const readsOf = (text) => (text.match(/\bprocess\.env\b(?!\.(?:NODE_ENV|NEXT_PHASE)\b)/g) ?? []).length;

/** The problems: a file that reads the environment and is not listed, a listed file past its ceiling, under it, or gone. */
export function problemsOf(counts, ratchet) {
  const problems = [];
  for (const [file, reads] of Object.entries(counts)) {
    if (reads === 0) continue;
    const ceiling = ratchet[file];
    if (ceiling === undefined) problems.push(`${file}: reads process.env ${reads}×: read it through lib/env.ts or lib/env.public.ts`);
    else if (reads > ceiling) problems.push(`${file}: reads process.env ${reads}×, over its listed ${ceiling}: read the new ones through lib/env.ts`);
  }
  for (const [file, ceiling] of Object.entries(ratchet)) {
    const reads = counts[file];
    if (reads === undefined || reads === 0) problems.push(`${file}: listed but reads nothing now, remove it from process-env-ratchet.json`);
    else if (reads < ceiling) problems.push(`${file}: reads process.env ${reads}×, under its listed ${ceiling}: set its ceiling to ${reads} in process-env-ratchet.json`);
  }
  return problems;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = relative(process.cwd(), fileURLToPath(new URL('..', import.meta.url))) || '.';
  // A tracked file deleted from the working tree but not yet staged is gone for the check too.
  const files = execFileSync('git', ['ls-files', '-z', '--deduplicate'], { cwd: root, encoding: 'utf8' })
    .split('\0')
    .filter((file) => isChecked(file) && existsSync(join(root, file)));
  const counts = Object.fromEntries(files.map((file) => [file, readsOf(readFileSync(join(root, file), 'utf8'))]));
  if (process.argv.includes('--list')) {
    const reading = Object.entries(counts)
      .filter(([, reads]) => reads > 0)
      .sort(([a], [b]) => a.localeCompare(b));
    console.log(JSON.stringify(Object.fromEntries(reading), null, 2));
    process.exit(0);
  }
  const ratchet = JSON.parse(readFileSync(new URL('./process-env-ratchet.json', import.meta.url), 'utf8'));
  const problems = problemsOf(counts, ratchet);
  for (const problem of problems) console.error(`check-process-env: ${problem}`);
  console.log(`check-process-env: ${files.length} files, ${Object.keys(ratchet).length} listed still reading process.env`);
  if (problems.length) process.exit(1);
}

// No source file over MAX_LINES lines. Specs, fixtures, snapshots and generated files are not counted.
// Files over the limit today are listed in `scripts/max-lines-ratchet.json` with their line count as a ceiling: a
// listed file may shrink, never grow: a PR that shrinks it lowers its ceiling to the new count, and one that brings it
// under the limit (or deletes it) removes its entry; the check fails until it does, so the list only shrinks. A PR
// that has to add lines to a listed file splits it first.
// Run: `node scripts/check-max-lines.mjs` (in `pnpm lint`); `--list` prints today's files over the limit as JSON.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

export const MAX_LINES = 500;

const SOURCE = /\.(?:ts|tsx|mts|cts|js|jsx|mjs|cjs)$/;
const NOT_COUNTED = /(?:\.spec\.|(?:^|\/)__fixtures__\/|\.fixtures\.|(?:^|\/)__snapshots__\/|^types\/generated\/|\.generated\.ts$)/;

/** Whether a tracked path is a source file the limit applies to. */
export const isCounted = (path) => SOURCE.test(path) && !NOT_COUNTED.test(path);

/** Lines of a text, as `wc -l` counts them plus a last line with no new line. */
export const linesOf = (text) => (text === '' ? 0 : text.split('\n').length - (text.endsWith('\n') ? 1 : 0));

/**
 * The problems: a file over the limit and not listed, a listed file past its ceiling, under its ceiling (lower it),
 * under the limit or gone.
 */
export function problemsOf(counts, ratchet, max = MAX_LINES) {
  const problems = [];
  for (const [file, lines] of Object.entries(counts)) {
    if (lines <= max) continue;
    const ceiling = ratchet[file];
    if (ceiling === undefined) problems.push(`${file}: ${lines} lines, over ${max}: split it`);
    else if (lines > ceiling) problems.push(`${file}: ${lines} lines, over its listed ${ceiling}: split it first`);
  }
  for (const [file, ceiling] of Object.entries(ratchet)) {
    const lines = counts[file];
    if (lines === undefined) problems.push(`${file}: listed but gone, remove it from max-lines-ratchet.json`);
    else if (lines <= max) problems.push(`${file}: ${lines} lines, under ${max} now, remove it from max-lines-ratchet.json`);
    else if (lines < ceiling) problems.push(`${file}: ${lines} lines, under its listed ${ceiling}: set its ceiling to ${lines} in max-lines-ratchet.json`);
  }
  return problems;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = relative(process.cwd(), fileURLToPath(new URL('..', import.meta.url))) || '.';
  // A tracked file deleted from the working tree but not yet staged is gone for the check too.
  const files = execFileSync('git', ['ls-files', '-z', '--deduplicate'], { cwd: root, encoding: 'utf8' })
    .split('\0')
    .filter((file) => isCounted(file) && existsSync(join(root, file)));
  const counts = Object.fromEntries(files.map((file) => [file, linesOf(readFileSync(join(root, file), 'utf8'))]));
  if (process.argv.includes('--list')) {
    const over = Object.entries(counts)
      .filter(([, lines]) => lines > MAX_LINES)
      .sort(([a], [b]) => a.localeCompare(b));
    console.log(JSON.stringify(Object.fromEntries(over), null, 2));
    process.exit(0);
  }
  const ratchet = JSON.parse(readFileSync(new URL('./max-lines-ratchet.json', import.meta.url), 'utf8'));
  const problems = problemsOf(counts, ratchet);
  for (const problem of problems) console.error(`check-max-lines: ${problem}`);
  console.log(`check-max-lines: ${files.length} files, ${Object.keys(ratchet).length} listed over ${MAX_LINES}`);
  if (problems.length) process.exit(1);
}

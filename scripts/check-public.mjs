// This repository is public. The check fails when a tracked file holds a word that must stay out of it (AGENTS.md
// says which kinds). The words are not in this repository: the check reads them from `PUBLIC_CHECK_WORDS` (words
// separated by commas, spaces or new lines) and passes with a notice when it is not set.
//
// An entry matches case-insensitively wherever it stands between characters that are not letters or digits, so a
// dotted address or a hyphenated name matches whole; camelCase identifiers are split before matching. Files with a
// zero byte, and known binary types, are skipped. Run: `PUBLIC_CHECK_WORDS=... node scripts/check-public.mjs` (in
// `pnpm lint`).
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Extensions read as binary and skipped. */
export const BINARY = /\.(?:png|jpe?g|gif|webp|avif|ico|woff2?|ttf|otf|eot|pdf|zip|gz|mp4|webm|wasm)$/i;

/** The words of a setting: lower-cased, split on commas and white space. */
export const forbiddenOf = (setting = '') =>
  new Set(
    setting
      .split(/[\s,]+/)
      .map((word) => word.trim().toLowerCase())
      .filter(Boolean),
  );

const escaped = (word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** One pattern per entry: the entry between characters that are not letters or digits. */
export const patternsOf = (forbidden) =>
  [...forbidden].map((word) => new RegExp(`(?<![a-z0-9])${escaped(word)}(?![a-z0-9])`));

/** Where a text holds a forbidden entry: its line and column, one entry per line. */
export function findingsOf(text, forbidden) {
  const patterns = patternsOf(forbidden);
  const found = [];
  text.split('\n').forEach((line, index) => {
    const plain = line.toLowerCase();
    const split = line.replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase();
    for (const pattern of patterns) {
      const at = plain.search(pattern);
      if (at < 0 && split.search(pattern) < 0) continue;
      found.push({ line: index + 1, column: at + 1 || 1 });
      return;
    }
  });
  return found;
}

/** The problems in a list of files under a root, as `file:line:column` lines; binary files are skipped. */
export function problemsIn(root, files, forbidden, read = (path) => readFileSync(path, 'utf8')) {
  const problems = [];
  for (const file of files) {
    if (BINARY.test(file)) continue;
    const text = read(join(root, file));
    if (text.includes('\0')) continue;
    for (const { line, column } of findingsOf(text, forbidden)) {
      problems.push(`${file}:${line}:${column} holds a word this public repository must not (see AGENTS.md)`);
    }
  }
  return problems;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const forbidden = forbiddenOf(process.env.PUBLIC_CHECK_WORDS);
  if (!forbidden.size) {
    console.log('check-public: no words given (PUBLIC_CHECK_WORDS is not set), nothing checked');
    process.exit(0);
  }
  const root = relative(process.cwd(), fileURLToPath(new URL('..', import.meta.url))) || '.';
  const files = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean);
  const problems = problemsIn(root, files, forbidden);
  for (const problem of problems) console.error(`check-public: ${problem}`);
  console.log(`check-public: ${files.length} files, ${forbidden.size} words`);
  if (problems.length) process.exit(1);
}

// Unused code, by knip (configuration: knip.json). Two runs: production mode (specs, fixtures and design screens are
// not entry points, so code only they reach counts as unused) for files, exports, types and dependencies; default
// mode for devDependencies.
//
// Unused files, dependencies, devDependencies, unlisted dependencies, unresolved imports and binaries fail at once.
// Unused exports, types and duplicate exports fail unless `scripts/knip-ratchet.json` lists them, by file and name.
// The list only shrinks: an entry that is no longer reported fails too, so a PR that clears one removes it from the
// list. Run: `node scripts/check-knip.mjs` (in `pnpm lint`); `--list` prints today's findings as the list's JSON.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { relative } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Kinds that fail on any finding. */
export const FATAL = ['files', 'dependencies', 'devDependencies', 'optionalPeerDependencies', 'unlisted', 'unresolved', 'binaries'];

/** Kinds held by the shrink-only list. */
export const LISTED = ['exports', 'types', 'duplicates', 'enumMembers', 'nsExports', 'nsTypes'];

const nameOf = (kind, item) => (kind === 'duplicates' ? item.map((entry) => entry.name).join('|') : item.name);

/** The findings of one knip JSON report, as `{ fatal: string[], listed: { [file]: { [kind]: string[] } } }`. */
export function findingsOf(report) {
  const fatal = [];
  const listed = {};
  for (const issue of report.issues) {
    for (const kind of FATAL) {
      for (const item of issue[kind] ?? []) fatal.push(`${kind}: ${issue.file}${item.name ? ` ${item.name}` : ''}`);
    }
    for (const kind of LISTED) {
      const names = (issue[kind] ?? []).map((item) => nameOf(kind, item)).sort();
      if (!names.length) continue;
      listed[issue.file] ??= {};
      listed[issue.file][kind] = names;
    }
  }
  const sorted = Object.fromEntries(Object.entries(listed).sort(([a], [b]) => a.localeCompare(b)));
  return { fatal: fatal.sort(), listed: sorted };
}

/** The problems: every fatal finding, every listed-kind finding the list lacks, and every list entry no longer found. */
export function problemsOf({ fatal, listed }, ratchet) {
  const problems = [...fatal];
  const keys = (findings) =>
    Object.entries(findings).flatMap(([file, kinds]) =>
      Object.entries(kinds).flatMap(([kind, names]) => names.map((name) => `${kind}: ${file} ${name}`)),
    );
  const found = new Set(keys(listed));
  const allowed = new Set(keys(ratchet));
  for (const key of found) if (!allowed.has(key)) problems.push(`not allowed: ${key}`);
  for (const key of allowed) if (!found.has(key)) problems.push(`no longer found, remove it from knip-ratchet.json: ${key}`);
  return problems;
}

/** knip's own bin, run with this Node: no package manager in between, so it runs the same on every system. */
const KNIP = fileURLToPath(new URL('../node_modules/knip/bin/knip.js', import.meta.url));

const knip = (root, args) =>
  JSON.parse(
    execFileSync(process.execPath, [KNIP, '--reporter', 'json', '--no-exit-code', ...args], {
      cwd: root,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
    }),
  );

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = relative(process.cwd(), fileURLToPath(new URL('..', import.meta.url))) || '.';
  const production = findingsOf(knip(root, ['--production']));
  const dev = findingsOf(knip(root, ['--dependencies']));
  const findings = {
    // Production mode does not see devDependencies, so it reports the binaries they provide: those come from the
    // default-mode run.
    fatal: [
      ...production.fatal.filter((line) => !line.startsWith('binaries')),
      ...dev.fatal.filter((line) => line.startsWith('devDependencies') || line.startsWith('binaries')),
    ],
    listed: production.listed,
  };
  if (process.argv.includes('--list')) {
    console.log(JSON.stringify(findings.listed, null, 2));
    process.exit(0);
  }
  const ratchet = JSON.parse(readFileSync(new URL('./knip-ratchet.json', import.meta.url), 'utf8'));
  const problems = problemsOf(findings, ratchet);
  for (const problem of problems) console.error(`check-knip: ${problem}`);
  const held = Object.values(ratchet).reduce((sum, kinds) => sum + Object.values(kinds).flat().length, 0);
  console.log(`check-knip: ${held} listed findings left`);
  if (problems.length) process.exit(1);
}

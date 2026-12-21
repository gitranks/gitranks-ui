// The direction of imports, by dependency-cruiser, over production files (specs, fixtures and tooling are outside).
// Type-only imports count.
//
// - Layers: a folder imports only from its own layer or a lower one (`LAYERS`), and nothing of the repo outside them.
// - Route privacy: what stands under a `components/` of `app/<route>/` is imported only from under `app/<route>/`. The
//   route is the first folder of the address: groups and slots are not part of it, and a page below another may share
//   its parts. `design/` draws every screen, so it may import any.
// - Infrastructure: a folder under `lib/` that is not a domain imports no domain, except the three that list every
//   domain's pages (`AGGREGATORS`) and the sign-in files in `AUTH_EXCEPTIONS`. A new folder joins `DOMAINS` or
//   `INFRASTRUCTURE`.
// - The course kernel (`lib/course-kit`, `components/course-kit`) imports no domain, and of `components/` only the
//   primitives and the shared parts. The workspace imports no product (`PRODUCTS`) but Learn's addresses,
//   `lib/learn/learn-links.ts`. The products build on both.
// - No cycles, of any length.
// - Every import of a file of the repo resolves: one that does not could hide any of the above.
//
// `scripts/deps-ratchet.json` lists what `utils/` still imports from above it, by file. The list only shrinks: an
// entry no longer found fails too, so the PR that clears one removes it.
// Run: `node scripts/check-deps.mjs` (in `pnpm lint`); `--list` prints today's findings as the list's JSON.
//
// dependency-cruiser reads TypeScript with a version of the compiler it supports, which `package.json` gives to it
// alone (`packageExtensions`): with this repo's own it falls back to a JavaScript parser that misses type-only exports.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** From the bottom: `types/` 0, `utils/` 1, and so on. The root files not named here (the configs) are tooling. */
export const LAYERS = [
  '^types/',
  '^utils/',
  '^(?:lib|badge|graphql)/|^auth(?:\\.config)?\\.ts$',
  '^components/',
  '^(?:app|design)/|^proxy\\.ts$',
];

export const DOMAINS = [
  'badge',
  'build',
  'contribute',
  'daily-updates',
  'follow',
  'home',
  'interviews',
  'learn',
  'link-token',
  'packages',
  'profile',
  'profile-share',
  'rankings',
  'repo',
  'skills',
  'unsung-hero',
  'workspace',
];

/** The folders under `lib/` every domain shares. */
export const INFRASTRUCTURE = [
  'api',
  'auth',
  'cache',
  'course-kit',
  'figma',
  'graphql',
  'languages',
  'parse',
  'personal',
  'proxy',
  'routing',
  'seo',
  'shell',
  'sitemap',
  'social-card',
  'text',
];

export const AGGREGATORS = ['routing', 'seo', 'sitemap'];

/** Sign-in reads a domain in these files: the workspace's paths and grants, the follow and unsung-hero cookies. */
const AUTH_EXCEPTIONS = [
  ['^lib/auth/light-sign-in\\.ts$', '^lib/workspace/paths\\.ts$'],
  ['^lib/auth/auth-callbacks\\.ts$', '^lib/(?:workspace/grant/grant-adapter|follow/verified-email)\\.ts$'],
  ['^lib/auth/sign-out\\.ts$', '^lib/unsung-hero/hero-application-cookie\\.ts$'],
];

/** The domains that are products of their own, over the shared workspace and the course kernel. */
const PRODUCTS = ['build', 'contribute', 'interviews', 'learn', 'skills'];

const domain = `^lib/(?:${DOMAINS.join('|')})/`;
const SOURCE = /\.[cm]?[jt]sx?$/;
const OUTSIDE = '\\.d\\.ts$|\\.spec\\.|(?:^|/)__fixtures__/|\\.fixtures\\.';

export const RULES = {
  forbidden: [
    ...LAYERS.slice(0, -1).map((path, index) => ({
      name: 'layer',
      severity: 'error',
      from: { path },
      to: { path: LAYERS.slice(index + 1).join('|') },
    })),
    ...AUTH_EXCEPTIONS.map(([path, allowed]) => ({
      name: 'infrastructure',
      severity: 'error',
      from: { path },
      to: { path: domain, pathNot: allowed },
    })),
    {
      name: 'infrastructure',
      severity: 'error',
      from: {
        path: '^lib/',
        pathNot: [domain, `^lib/(?:${AGGREGATORS.join('|')})/`, ...AUTH_EXCEPTIONS.map(([path]) => path)],
      },
      to: { path: domain },
    },
    // The kernel's logic is a shared folder under `lib/`, so the rule above holds it.
    {
      name: 'course-kit',
      severity: 'error',
      from: { path: '^components/course-kit/' },
      to: { path: `${domain}|^components/`, pathNot: '^components/(?:course-kit|shared|ui)/' },
    },
    {
      name: 'workspace',
      severity: 'error',
      from: { path: '^(?:lib|components)/workspace/' },
      to: { path: `^(?:lib|components)/(?:${PRODUCTS.join('|')})/`, pathNot: '^lib/learn/learn-links\\.ts$' },
    },
    { name: 'cycle', severity: 'error', from: {}, to: { circular: true } },
  ],
};

const isInLayers = (path) => LAYERS.some((layer) => new RegExp(layer).test(path));

/** Whether a tracked path is a production file of one of the layers. */
export const isScanned = (path) => SOURCE.test(path) && !new RegExp(OUTSIDE).test(path) && isInLayers(path);

/** The folders under `lib/` that are on neither list. */
export const unnamedFoldersOf = (files) => [
  ...new Set(
    files
      .map((file) => /^lib\/([^/]+)\//.exec(file)?.[1])
      .filter((folder) => folder && !DOMAINS.includes(folder) && !INFRASTRUCTURE.includes(folder)),
  ),
];

/** The first folder of a route's address, from its folders under `app/`; null when they name none. */
function routeOf(folders) {
  const address = [];
  for (const folder of folders) {
    // A slot and a group are not part of the address.
    if (folder.startsWith('@') || /^\([^.)][^)]*\)$/.test(folder)) continue;
    // An intercepting folder stands in for a page beside it, `(.)a`, a level up, `(..)a`, or at the top, `(...)a`.
    const [marks] = /^(?:\(\.{1,3}\))*/.exec(folder);
    if (marks.includes('(...)')) address.length = 0;
    else address.length = Math.max(0, address.length - marks.split('(..)').length + 1);
    address.push(folder.slice(marks.length));
  }
  return address[0] ?? null;
}

/** Whether `from` imports a route's own part, `to`, from outside that route. */
export function crossesRoute(from, to) {
  const target = to.split('/').slice(1, -1);
  const at = target.indexOf('components');
  if (!to.startsWith('app/') || at === -1 || from.startsWith('design/')) return false;
  if (!from.startsWith('app/')) return true;
  const route = routeOf(target.slice(0, at));
  // Parts of a group, a slot or `app/` itself are for everything under that folder.
  if (route === null) return !from.startsWith(['app', ...target.slice(0, at), ''].join('/'));
  const own = from.split('/').slice(1, -1);
  const until = own.indexOf('components');
  return routeOf(until === -1 ? own : own.slice(0, until)) !== route;
}

/** The findings of one cruise: `rule: from -> to`, a cycle once, from its first file by name, with its whole way. */
export function findingsOf({ summary, modules }) {
  const findings = summary.violations.map(({ rule, from, to, cycle }) => {
    if (rule.name !== 'cycle') return `${rule.name}: ${from} -> ${to}`;
    const files = cycle.map((step) => step.name);
    const first = files.indexOf([...files].sort()[0]);
    return `cycle: ${[...files.slice(first), ...files.slice(0, first), files[first]].join(' -> ')}`;
  });
  for (const { source, dependencies } of modules) {
    for (const { module, resolved, couldNotResolve } of dependencies) {
      // A package's own files are not the repo's.
      if (!/^(?:\.|@\/)/.test(module)) continue;
      if (couldNotResolve) findings.push(`unresolved: ${source} -> ${module}`);
      else if (crossesRoute(source, resolved)) findings.push(`route-private: ${source} -> ${resolved}`);
      else if (SOURCE.test(resolved) && !isInLayers(resolved)) findings.push(`outside: ${source} -> ${resolved}`);
    }
  }
  return [...new Set(findings)].sort();
}

/** The problems: a finding the list lacks, and a list entry no longer found. */
export function problemsOf(findings, ratchet) {
  return [
    ...findings.filter((finding) => !ratchet.includes(finding)),
    ...ratchet
      .filter((entry) => !findings.includes(entry))
      .map((entry) => `no longer found, remove it from deps-ratchet.json: ${entry}`),
  ];
}

/** One cruise over `files`, read from `root`. */
export async function cruiseFiles(files, root) {
  // Read here, not at the top: the spec of the pure parts needs neither.
  const { cruise, getAvailableTranspilers } = await import('dependency-cruiser');
  const { default: extractTSConfig } = await import('dependency-cruiser/config-utl/extract-ts-config');
  if (!getAvailableTranspilers().some(({ name, available }) => name === 'typescript' && available)) {
    throw new Error('check-deps: dependency-cruiser has no TypeScript it supports, see packageExtensions in package.json');
  }
  const { output } = await cruise(
    // It takes each path as a glob: the marks of a dynamic route or a group would be read as patterns.
    files.map((file) => file.replace(/[()[\]{}*?!+@]/g, '?')),
    {
      baseDir: root,
      validate: true,
      ruleSet: RULES,
      parser: 'tsc',
      tsPreCompilationDeps: true,
      tsConfig: { fileName: join(root, 'tsconfig.json') },
      // An import of a fixture counts; what the fixture imports does not.
      doNotFollow: { path: OUTSIDE },
      exclude: { path: 'node_modules|^\\.next/' },
    },
    { extensions: ['.ts', '.tsx', '.d.ts', '.mts', '.cts', '.mjs', '.cjs', '.js', '.jsx', '.json', '.css'] },
    { tsConfig: extractTSConfig(join(root, 'tsconfig.json')) },
  );
  const result = /** @type {import('dependency-cruiser').ICruiseResult} */ (output);
  const read = new Set(result.modules.map((module) => module.source));
  const missed = files.filter((file) => !read.has(file));
  if (missed.length) throw new Error(`check-deps: ${missed.length} files not read: ${missed.slice(0, 5).join(', ')}`);
  return result;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL('..', import.meta.url));
  // A tracked file deleted from the working tree but not yet staged is gone for the check too.
  const files = execFileSync('git', ['ls-files', '-z', '--deduplicate'], { cwd: root, encoding: 'utf8' })
    .split('\0')
    .filter((file) => isScanned(file) && existsSync(join(root, file)));
  const result = await cruiseFiles(files, root);
  const findings = findingsOf(result);
  if (process.argv.includes('--list')) {
    console.log(JSON.stringify(findings, null, 2));
    process.exit(0);
  }
  const ratchet = JSON.parse(readFileSync(new URL('./deps-ratchet.json', import.meta.url), 'utf8'));
  const problems = [
    ...unnamedFoldersOf(files).map((folder) => `lib/${folder} is in neither DOMAINS nor INFRASTRUCTURE`),
    ...problemsOf(findings, ratchet),
  ];
  for (const problem of problems) console.error(`check-deps: ${problem}`);
  console.log(`check-deps: ${files.length} files, ${result.modules.length} modules, ${ratchet.length} listed`);
  if (problems.length) process.exit(1);
}

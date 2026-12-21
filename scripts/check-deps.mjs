// The direction of imports, by dependency-cruiser, over production files (specs, fixtures, tooling and generated
// ambient types are outside). Type-only imports count.
//
// - Layers: a folder imports only from its own layer or a lower one (`LAYERS`).
// - Route privacy: `app/<route>/**/components` is imported only from under `app/<route>`, route groups aside.
//   `design/` draws every screen, so it may.
// - Infrastructure: a folder under `lib/` that is not a domain imports no domain, except the three that list every
//   domain's pages (`AGGREGATORS`) and the sign-in files in `AUTH_EXCEPTIONS`. A new domain joins `DOMAINS`.
// - The course kernel (`lib/course-kit`, `components/course-kit`) imports no domain, and the workspace no product
//   (`PRODUCTS`) but Learn's addresses, `lib/learn/learn-links.ts`: both are what the products build on.
// - No cycles, of any length.
//
// `scripts/deps-ratchet.json` lists what 'utils/' still imports from above it, by file. The list only shrinks: an
// entry no longer found fails too, so the PR that clears one removes it.
// Run: `node scripts/check-deps.mjs` (in `pnpm lint`); `--list` prints today's findings as the list's JSON.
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

export const AGGREGATORS = ['routing', 'seo', 'sitemap'];

/** Sign-in reads a domain in these files: the workspace's paths and grants, the follow and unsung-hero cookies. */
const AUTH_EXCEPTIONS = [
  ['^lib/auth/light-sign-in\\.ts$', '^lib/workspace/paths\\.ts$'],
  ['^lib/auth/auth-callbacks\\.ts$', '^lib/workspace/grant-adapter\\.ts$|^lib/follow/'],
  ['^lib/auth/sign-out\\.ts$', '^lib/unsung-hero/'],
];

/** The domains that are products of their own, over the shared workspace and the course kernel. */
const PRODUCTS = ['build', 'contribute', 'interviews', 'learn', 'skills'];

const domain = `^lib/(?:${DOMAINS.join('|')})/`;
/** A page's route folder, straight under `app/` or inside a route group or a slot: there is at most one of those. */
const ROUTES = ['^app/([^(@/][^/]*)/', '^app/[(@][^/]+/([^/]+)/'];

export const RULES = {
  forbidden: [
    ...LAYERS.slice(0, -1).map((path, index) => ({
      name: 'layer',
      severity: 'error',
      from: { path },
      to: { path: LAYERS.slice(index + 1).join('|') },
    })),
    ...ROUTES.map((path) => ({
      name: 'route-private',
      severity: 'error',
      from: { path },
      to: { path: '^app/.+/components/', pathNot: ['^app/$1/', '^app/[(@][^/]+/$1/'] },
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
      to: { path: `^(?:lib|components)/(?:${DOMAINS.join('|')})/` },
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

const SOURCE = /\.(?:ts|tsx|mts)$/;
const OUTSIDE = /\.d\.ts$|\.spec\.|(?:^|\/)__fixtures__\/|\.fixtures\./;

/** Whether a tracked path is a production file of one of the layers. */
export const isScanned = (path) =>
  SOURCE.test(path) && !OUTSIDE.test(path) && LAYERS.some((layer) => new RegExp(layer).test(path));

/** The findings of one cruise: `rule: from -> to`, a cycle once, from its first file by name, with its whole way. */
export function findingsOf(violations) {
  const findings = violations.map(({ rule, from, to, cycle }) => {
    if (rule.name !== 'cycle') return `${rule.name}: ${from} -> ${to}`;
    const files = cycle.map((step) => step.name);
    const first = files.indexOf([...files].sort()[0]);
    return `cycle: ${[...files.slice(first), ...files.slice(0, first), files[first]].join(' -> ')}`;
  });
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

/** Every finding among `files`, read from `root`. */
export async function cruiseFiles(files, root) {
  // Read here, not at the top: the spec of the pure parts needs neither.
  const { cruise } = await import('dependency-cruiser');
  const { default: extractTSConfig } = await import('dependency-cruiser/config-utl/extract-ts-config');
  const { output } = await cruise(
    files,
    {
      baseDir: root,
      validate: true,
      ruleSet: RULES,
      tsPreCompilationDeps: true,
      tsConfig: { fileName: join(root, 'tsconfig.json') },
      doNotFollow: { path: 'node_modules' },
      exclude: { path: 'node_modules|^\\.next/' },
    },
    { extensions: ['.ts', '.tsx', '.mts', '.mjs', '.js', '.json', '.css'] },
    { tsConfig: extractTSConfig(join(root, 'tsconfig.json')) },
  );
  return /** @type {import('dependency-cruiser').ICruiseResult} */ (output);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL('..', import.meta.url));
  // A tracked file deleted from the working tree but not yet staged is gone for the check too.
  const files = execFileSync('git', ['ls-files', '-z', '--deduplicate'], { cwd: root, encoding: 'utf8' })
    .split('\0')
    .filter((file) => isScanned(file) && existsSync(join(root, file)));
  const { summary, modules } = await cruiseFiles(files, root);
  const findings = findingsOf(summary.violations);
  if (process.argv.includes('--list')) {
    console.log(JSON.stringify(findings, null, 2));
    process.exit(0);
  }
  const ratchet = JSON.parse(readFileSync(new URL('./deps-ratchet.json', import.meta.url), 'utf8'));
  const problems = problemsOf(findings, ratchet);
  for (const problem of problems) console.error(`check-deps: ${problem}`);
  console.log(`check-deps: ${files.length} files, ${modules.length} modules, ${ratchet.length} listed`);
  if (problems.length) process.exit(1);
}

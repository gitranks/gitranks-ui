// Contribute and Learn share one workspace. What both sides use lives in `lib/workspace/` and `components/workspace/`;
// what one side alone uses lives in its own folders. The player and question code Learn, Build and Interviews share
// is `lib/course-kit/` and `components/course-kit/`, which import no product. This check keeps the sides from importing
// each other:
//
// | Folder                                  | May import (besides the site-wide modules, which every folder may)      |
// | --------------------------------------- | ----------------------------------------------------------------------- |
// | lib/course-kit/ (site-wide: any folder  | itself                                                                  |
// |   may import it)                        |                                                                         |
// | components/course-kit/ (any folder that | itself, lib/course-kit/                                                 |
// |   may import components/workspace/ may  |                                                                         |
// |   import it)                            |                                                                         |
// | lib/workspace/                          | itself                                                                  |
// | lib/contribute/, lib/learn/             | itself, lib/workspace/                                                  |
// | components/workspace/                   | itself, lib/workspace/; its pull-request/ folder also                   |
// |                                         |   lib/learn/learn-links                                                 |
// | components/contribute/                  | itself (not its screens/), lib/contribute/, lib/workspace/,             |
// |                                         |   components/workspace/                                                 |
// | components/learn/                       | itself (not its front/), lib/learn/, lib/workspace/,                    |
// |                                         |   components/workspace/,                                                |
// |                                         |   components/learn/interviews-gate                                      |
// | lib/auth/ (site-wide: any folder may    | itself, lib/workspace/                                                  |
// |   import it)                            |                                                                         |
// | Contribute's pages (contribute/ in the  | anything but lib/learn/, components/learn/ and Learn's pages            |
// |   groups (workspace) and (onboarding),  |                                                                         |
// |   and their screens,                    |                                                                         |
// |   components/contribute/screens/)       |                                                                         |
// | Learn's pages (the groups (learn) and   | anything but lib/contribute/, components/contribute/ and Contribute's   |
// |   (player), their screens in            |   pages                                                                 |
// |   components/learn/front/, Learn's pages|                                                                         |
// |   under /my (the fixer's walkthrough,   |                                                                         |
// |   a lesson), and Learn's                |                                                                         |
// |   pages in (public))                    |                                                                         |
// | Shared pages (both products open them:  | anything but either product's own: lib/learn/, components/learn/,       |
// |   (workspace)/my/ and (player)/my/,     |   lib/contribute/, components/contribute/ and either product's pages    |
// |   Approve included)                     |   but components/learn/pull-request-gate                                |
// | lib/skills/ (Skills, shared by every    | itself, Learn's read-only parts (lib/learn/), Build's (lib/build/),     |
// |   product)                              |   lib/workspace/; never a server action                                 |
// | components/skills/                      | itself, lib/skills/, Learn's read-only parts (lib/learn/ and            |
// |                                         |   components/learn/, not its front/ or interviews-gate/), Build's       |
// |                                         |   (lib/build/), components/workspace/,                                  |
// |                                         |   lib/workspace/; never a server action                                 |
// | The Skills page (app/profile/[login]/   | anything but Contribute's own (lib/contribute/, components/contribute/, |
// |   skills/)                              |   its pages), Learn's pages and any server action                       |
// | lib/build/ (Build)                      | itself, lib/workspace/                                                  |
// | components/build/                       | itself, lib/build/, components/workspace/ (not its pull-request/        |
// |                                         |   folder, which reads Learn), lib/workspace/                            |
// | Build's routes (the groups (build) and  | themselves, lib/build/, components/build/, components/workspace/ (not   |
// |   (build-player), app/api/me/build/,    |   its pull-request/ folder), lib/workspace/                             |
// |   the start flow app/(onboarding)/build)|                                                                         |
// | components/build/doors-gate (the doors  | itself, components/build/doors/, lib/workspace/; it fetches that code   |
// |   into Build on Learn's pages and an    |   with import() only for a signed-in person, so nothing but Build may    |
// |   issue's page)                         |   import components/build/doors/, site-wide modules included            |
// | lib/interviews/ (Interviews)            | itself, lib/workspace/                                                  |
// | components/interviews/                  | itself, lib/interviews/, components/workspace/ (not its pull-request/   |
// |                                         |   folder), lib/workspace/                                               |
// | Interviews' routes (the groups          | themselves, lib/interviews/, components/interviews/,                    |
// |   (interviews) and (interviews-player), |   components/workspace/ (not its pull-request/ folder), lib/workspace/  |
// |   app/api/me/interviews/)               |                                                                         |
// | components/learn/interviews-gate/ (the  | itself, components/interviews/, lib/interviews/, lib/workspace/;        |
// |   parts of Interviews on Learn's pages) |   Learn's types alone (`import type` from lib/learn/)                   |
//
// Build is a section of its own: nothing of Learn's or Contribute's. What it needs from Learn moved to the shared folders.
// Interviews is one too, apart from Build as well. Its parts on Learn's pages are a folder of Learn's: beside it
// only Learn's routes, and their screens in front/, may import Interviews.
//
// Learn's own parts include components/learn/entity/, the Learn card on a project's page. A server action module is
// one whose file starts with the `'use server'` directive, or one of Learn's modules named `actions` or
// `<name>.actions`: what changes a person's data, never imported by Skills. Only a direct import is checked: an action
// a client component imports, drawn by Skills, is not followed.
//
// Specs and fixtures are not checked. The imports that still cross are listed in `ALLOWED` below, by the importing
// file and the imported module; the list only shrinks: an entry that no longer crosses fails the check too.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, posix, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * The crossings left today, as `<file> -> <module>` (the module's path without its extension): the shared pages under
 * `/my` that still draw a product's own parts (Settings' two groups, the start page, an issue's page),
 * until those parts move to the shared folders or the pages are replaced.
 */
export const ALLOWED = [
  'app/(workspace)/my/issues/[id]/page.tsx -> lib/learn/learn.data',
  'app/(workspace)/my/settings/components/settings-pages.tsx -> components/contribute/mode-switch',
  'app/(workspace)/my/settings/components/settings-pages.tsx -> components/contribute/preferences-section',
  'app/(workspace)/my/settings/components/settings-pages.tsx -> components/contribute/set-list-screen',
  'app/(workspace)/my/settings/components/settings-pages.tsx -> components/contribute/settings-work-group',
  'app/(workspace)/my/settings/components/settings-pages.tsx -> lib/contribute/set-format',
  'app/(workspace)/my/settings/components/settings-view.tsx -> components/learn/settings/learn-email-rows',
  'app/(workspace)/my/settings/components/settings-view.tsx -> components/learn/settings/learn-preferences-group',
  'app/(workspace)/my/settings/components/settings-view.tsx -> lib/contribute/set-format',
  'app/(workspace)/my/settings/components/settings-view.tsx -> lib/contribute/work-summary',
  'app/(workspace)/my/settings/components/settings-view.tsx -> lib/learn/settings',
  'app/(workspace)/my/settings/components/settings-view.tsx -> lib/learn/settings.data',
  'app/(workspace)/my/settings/components/settings-view.tsx -> lib/learn/setup',
];

/** Build's routes: its two groups, its start flow inside the flow frame, and its personal API routes. */
const BUILD_ROUTES = ['app/(build)/', 'app/(build-player)/', 'app/(onboarding)/build/', 'app/api/me/build/'];

/** Interviews' routes: its two groups and its personal API routes. */
const INTERVIEWS_ROUTES = ['app/(interviews)/', 'app/(interviews-player)/', 'app/api/me/interviews/'];

/** The folder rule's name for a path, or null for a site-wide module every folder may import. */
export function zoneOf(path) {
  if (path.startsWith('lib/interviews/')) return 'lib/interviews';
  if (path.startsWith('components/interviews/')) return 'components/interviews';
  if (INTERVIEWS_ROUTES.some((dir) => path.startsWith(dir))) return 'app/interviews';
  if (path.startsWith('lib/build/')) return 'lib/build';
  if (path.startsWith('components/build/doors-gate')) return 'components/build/doors-gate';
  if (path.startsWith('components/build/doors/')) return 'components/build/doors';
  if (path.startsWith('components/build/')) return 'components/build';
  if (BUILD_ROUTES.some((dir) => path.startsWith(dir))) return 'app/build';
  if (path.startsWith('lib/skills/')) return 'lib/skills';
  if (path.startsWith('components/skills/')) return 'components/skills';
  if (path.startsWith('app/profile/[login]/skills/')) return 'app/skills';
  if (path.startsWith('lib/course-kit/')) return 'lib/course-kit';
  if (path.startsWith('components/course-kit/')) return 'components/course-kit';
  if (path.startsWith('lib/workspace/')) return 'lib/workspace';
  if (path.startsWith('lib/auth/')) return 'lib/auth';
  if (path.startsWith('lib/contribute/')) return 'lib/contribute';
  if (path.startsWith('lib/learn/')) return 'lib/learn';
  if (path.startsWith('components/workspace/pull-request/')) return 'components/workspace/pull-request';
  if (path.startsWith('components/workspace/')) return 'components/workspace';
  // The screens of a product's pages, drawn by its routes alone: they follow the pages' rule, not the parts'.
  if (path.startsWith('components/contribute/screens/')) return 'app/contribute';
  if (path.startsWith('components/learn/front/')) return 'app/learn';
  if (path.startsWith('components/learn/interviews-gate/')) return 'components/learn/interviews-gate';
  if (path.startsWith('components/contribute/')) return 'components/contribute';
  if (path.startsWith('components/learn/')) return 'components/learn';
  if (/^app\/(?:\((?:workspace|onboarding)\)\/)?contribute\//.test(path)) return 'app/contribute';
  if (/^app\/(?:\((?:workspace|onboarding|public)\)\/)?learn\//.test(path)) return 'app/learn';
  // Under `/my`, Learn's own pages are Learn's: the fixer's walkthrough (only a Learn fix has one) and a pull request's
  // lesson. The rest, Approve first, is shared.
  if (/^app\/\(player\)\/my\/(?:[^/]+\/)*walkthrough\//.test(path)) return 'app/learn';
  if (/^app\/\(workspace\)\/my\/.*\/lesson\//.test(path)) return 'app/learn';
  if (/^app\/\((?:workspace|player)\)\/my\//.test(path)) return 'app/shared';
  if (/^app\/\((?:learn|player)\)\//.test(path)) return 'app/learn';
  return null;
}

const MAY_IMPORT = {
  'lib/course-kit': ['lib/course-kit'],
  'components/course-kit': ['components/course-kit', 'lib/course-kit'],
  'lib/workspace': ['lib/workspace'],
  'lib/skills': ['lib/skills', 'lib/learn', 'lib/build', 'lib/workspace'],
  'components/skills': [
    'components/skills',
    'lib/skills',
    'components/learn',
    'lib/learn',
    'lib/build',
    'components/course-kit',
    'components/workspace',
    'components/workspace/pull-request',
    'lib/workspace',
  ],
  'lib/contribute': ['lib/contribute', 'lib/workspace'],
  'lib/learn': ['lib/learn', 'lib/workspace'],
  'lib/build': ['lib/build', 'lib/workspace'],
  'components/build': ['components/build', 'components/build/doors', 'components/build/doors-gate', 'lib/build', 'components/course-kit', 'components/workspace', 'lib/workspace'],
  // The doors into Build on Learn's pages and an issue's page: the one part of Build their routes draw there. It fetches
  // the rest of Build's code with `import()` only for a signed-in person.
  'components/build/doors-gate': ['components/build/doors-gate', 'components/build/doors', 'lib/workspace'],
  // What the gate fetches: a route that drew one itself would give its code to every visitor.
  'components/build/doors': ['components/build/doors', 'components/build', 'lib/build', 'components/course-kit', 'components/workspace', 'lib/workspace'],
  'app/build': ['app/build', 'lib/build', 'components/build', 'components/build/doors', 'components/build/doors-gate', 'components/course-kit', 'components/workspace', 'lib/workspace'],
  'lib/interviews': ['lib/interviews', 'lib/workspace'],
  'components/interviews': ['components/interviews', 'lib/interviews', 'components/course-kit', 'components/workspace', 'lib/workspace'],
  // The parts of Interviews on Learn's pages: the one folder of Learn's parts that may import Interviews. Of the rest of
  // Learn it reads types alone (`TYPES_ONLY`).
  'components/learn/interviews-gate': [
    'components/learn/interviews-gate',
    'components/interviews',
    'lib/interviews',
    'lib/workspace',
  ],
  'app/interviews': ['app/interviews', 'lib/interviews', 'components/interviews', 'components/course-kit', 'components/workspace', 'lib/workspace'],
  'lib/auth': ['lib/auth', 'lib/workspace'],
  'components/workspace': ['components/course-kit', 'components/workspace', 'components/workspace/pull-request', 'lib/workspace'],
  'components/workspace/pull-request': ['components/course-kit', 'components/workspace', 'components/workspace/pull-request', 'lib/workspace'],
  'components/contribute': [
    'components/contribute',
    'components/course-kit',
    'components/workspace',
    'components/workspace/pull-request',
    'lib/contribute',
    'lib/workspace',
  ],
  'components/learn': [
    'components/learn',
    'components/learn/interviews-gate',
    'components/course-kit',
    'components/workspace',
    'components/workspace/pull-request',
    'lib/learn',
    'lib/workspace',
  ],
};

/** The folders a folder may import types from, with `import type` or `export type`, and nothing else. */
const TYPES_ONLY = {
  'components/learn/interviews-gate': ['lib/learn'],
};

const MAY_NOT_IMPORT = {
  'app/contribute': ['lib/learn', 'components/learn', 'components/learn/interviews-gate', 'app/learn'],
  'app/learn': ['lib/contribute', 'components/contribute', 'app/contribute'],
  'app/shared': ['lib/learn', 'components/learn', 'components/learn/interviews-gate', 'app/learn', 'lib/contribute', 'components/contribute', 'app/contribute'],
  'app/skills': ['lib/contribute', 'components/contribute', 'app/contribute', 'app/learn'],
};

/** The single modules a folder may import from a folder it may not. */
const MODULES = {
  // Learn's addresses a pull request's page links to.
  'components/workspace/pull-request': ['lib/learn/learn-links'],
  // Learn's part of the pull request's page, which its routes hand to it.
  'app/shared': ['components/learn/pull-request-gate'],
};

/**
 * The folders only these may import, whatever the importer, a site-wide module or the front page too: the code of
 * Build's doors, which `doors-gate` fetches. A static import of it would give it to every visitor of the page.
 */
const ONLY_FOR = {
  'components/build/doors': ['components/build', 'components/build/doors', 'components/build/doors-gate', 'app/build'],
};

/** The site-wide folders whose own imports are checked: any folder may import them. */
const SITE_WIDE = new Set(['lib/auth', 'lib/course-kit']);

/** The folders of Skills, which read Learn but never change a learner's data. */
const SKILLS_ZONES = new Set(['lib/skills', 'components/skills', 'app/skills']);

/** Whether a module is one of Learn's server actions by its name: `actions` or `<name>.actions` in Learn's folders. */
const isLearnAction = (module) =>
  (zoneOf(module) === 'lib/learn' || zoneOf(module) === 'components/learn') && /(?:^|[/.])actions$/.test(module);

/** Whether a source is a server action module: `'use server'` among the directives it starts with, after any comments. */
export function isServerActionSource(source) {
  let rest = source.replace(/^﻿/, '');
  for (;;) {
    rest = rest.replace(/^(?:\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/)+/, '');
    const directive = /^(['"])([^'"\n]*)\1\s*;?/.exec(rest);
    if (!directive) return false;
    if (directive[2] === 'use server') return true;
    rest = rest.slice(directive[0].length);
  }
}

/**
 * Whether a file at `from` may not import the module at `to` (both repo paths). `isServerAction` tells whether a
 * module's file is a server action module, which no Skills folder imports. `typeOnly`: the import brings types alone.
 */
export function crosses(from, to, isServerAction = () => false, typeOnly = false) {
  const a = zoneOf(from);
  const b = zoneOf(to);
  if (SKILLS_ZONES.has(a) && (isLearnAction(to) || isServerAction(to))) return true;
  if (ONLY_FOR[b]) return !ONLY_FOR[b].includes(a);
  // Site-wide modules: every folder may import them.
  if (!a || !b || SITE_WIDE.has(b)) return false;
  if (typeOnly && TYPES_ONLY[a]?.includes(b)) return false;
  if (MODULES[a]?.includes(to)) return false;
  if (MAY_IMPORT[a]) return !MAY_IMPORT[a].includes(b);
  return (MAY_NOT_IMPORT[a] ?? []).includes(b);
}

const SPECIFIER = /(?:\bfrom\s*|\bimport\s*\(\s*|^\s*import\s+)(['"])([^'"\n]+)\1/gm;

/**
 * The repo path a specifier names, without its extension; null for a package. Always with `/`, on every platform:
 * the folders' names are matched by their `/` prefixes.
 */
export function moduleOf(file, specifier) {
  if (specifier.startsWith('@/')) return posix.normalize(specifier.slice(2)).replace(/\.(?:tsx?|mjs|js)$/, '');
  if (!specifier.startsWith('.')) return null;
  return posix.normalize(posix.join(posix.dirname(file), specifier)).replace(/\.(?:tsx?|mjs|js)$/, '');
}

/** A whole `import type ... from '...'` or `export type ... from '...'`: it brings types alone. */
const TYPE_ONLY_IMPORT = /^\s*(?:import|export)\s+type\s+[^;'"]*?\bfrom\s*(['"])([^'"\n]+)\1/gm;

/** Every import of `source` (a file at `file`) the rule forbids, as `<file> -> <module>`. */
export function crossingsOf(file, source, isServerAction = () => false) {
  // Where each type-only import's specifier ends: a specifier found there brings types alone.
  const typeOnlyEnds = new Set([...source.matchAll(TYPE_ONLY_IMPORT)].map((match) => match.index + match[0].length));
  const found = new Set();
  for (const match of source.matchAll(SPECIFIER)) {
    const module = moduleOf(file, match[2]);
    const typeOnly = typeOnlyEnds.has(match.index + match[0].length);
    if (module && crosses(file, module, isServerAction, typeOnly)) found.add(`${file} -> ${module}`);
  }
  return [...found];
}

/** Whether a file is checked: TypeScript, not a spec or a fixture. */
export const isChecked = (path) =>
  /\.tsx?$/.test(path) && !/\.spec\.tsx?$/.test(path) && !path.includes('/__fixtures__/');

/** The problems: each crossing not allowed, and each allowed one that no longer crosses. */
export function problemsOf(crossings, allowed = ALLOWED) {
  const found = new Set(crossings);
  return [
    ...crossings.filter((crossing) => !allowed.includes(crossing)).map((crossing) => `not allowed: ${crossing}`),
    ...allowed
      .filter((entry) => !found.has(entry))
      .map((entry) => `no longer crosses, remove it from ALLOWED: ${entry}`),
  ];
}

/** The endings a module's file may have, `index` files included. */
const MODULE_FILES = ['.ts', '.tsx', '.mjs', '.js', '/index.ts', '/index.tsx'];

/** Whether a module (a repo path without its extension) is a server action module, read from its file under `root`. */
export function serverActionsUnder(root) {
  const known = new Map();
  return (module) => {
    if (!known.has(module)) {
      const file = MODULE_FILES.map((ending) => join(root, `${module}${ending}`)).find((path) => existsSync(path));
      known.set(module, file ? isServerActionSource(readFileSync(file, 'utf8')) : false);
    }
    return known.get(module);
  };
}

function filesUnder(root, dir) {
  let entries;
  try {
    entries = readdirSync(join(root, dir), { withFileTypes: true });
  } catch {
    return [];
  }
  return entries.flatMap((entry) => {
    const path = `${dir}/${entry.name}`;
    return entry.isDirectory() ? filesUnder(root, path) : [path];
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = relative(process.cwd(), fileURLToPath(new URL('..', import.meta.url))) || '.';
  const files = ['lib', 'components', 'app'].flatMap((dir) => filesUnder(root, dir)).filter(isChecked);
  const isServerAction = serverActionsUnder(root);
  const crossings = files.flatMap((file) => crossingsOf(file, readFileSync(join(root, file), 'utf8'), isServerAction));
  const problems = problemsOf(crossings);
  for (const problem of problems) console.error(`check-workspace-imports: ${problem}`);
  console.log(`check-workspace-imports: ${files.length} files, ${crossings.length} allowed crossings`);
  if (problems.length) process.exit(1);
}

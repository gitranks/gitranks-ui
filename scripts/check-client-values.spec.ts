import { describe, expect, it } from 'vitest';
import { parseAst } from 'vitest/node';

import { importsOf, isComponentExport, isEntry, problemsOf, resolveImport } from './check-client-values.mjs';

const program = (source: string, lang: 'ts' | 'tsx' = 'tsx') => parseAst(source, { lang });

/** The problems of a checkout made of `files` (path → source), walked from `entries`. */
const problems = (files: Record<string, string>, entries = Object.keys(files).filter(isEntry)) =>
  problemsOf(entries, {
    read: (path: string) => files[path],
    exists: (path: string) => Object.hasOwn(files, path),
    parse: parseAst,
  }).problems;

describe('the client values guard', () => {
  it('starts from the entries of app/: pages, layouts, routes and the files Next.js answers from', () => {
    expect(isEntry('app/page.tsx')).toBe(true);
    expect(isEntry('app/(workspace)/my/agent/[tab]/page.tsx')).toBe(true);
    expect(isEntry('app/repo/[owner]/[name]/(tabs)/layout.tsx')).toBe(true);
    expect(isEntry('app/llms.txt/route.ts')).toBe(true);
    expect(isEntry('app/opengraph-image.tsx')).toBe(true);
    expect(isEntry('app/sitemap.ts')).toBe(true);
    expect(isEntry('app/not-found.tsx')).toBe(true);
    expect(isEntry('app/repo/[owner]/[name]/components/repo-layout.tsx')).toBe(false);
    expect(isEntry('app/page.spec.tsx')).toBe(false);
    expect(isEntry('app/globals.css')).toBe(false);
    expect(isEntry('components/page.tsx')).toBe(false);
  });

  it('resolves the @/ alias, relative paths, extensions and index files, and leaves packages and assets out', () => {
    const files = new Set(['lib/a.ts', 'components/b/index.tsx', 'app/x/c.tsx', 'lib/d.mjs']);
    const exists = (path: string) => files.has(path);

    expect(resolveImport('app/x/page.tsx', '@/lib/a', exists)).toBe('lib/a.ts');
    expect(resolveImport('app/x/page.tsx', '@/components/b', exists)).toBe('components/b/index.tsx');
    expect(resolveImport('app/x/page.tsx', './c', exists)).toBe('app/x/c.tsx');
    expect(resolveImport('app/x/y/page.tsx', '../c', exists)).toBe('app/x/c.tsx');
    expect(resolveImport('app/x/page.tsx', '@/lib/d.mjs', exists)).toBe('lib/d.mjs');
    expect(resolveImport('app/x/page.tsx', 'react', exists)).toBeNull();
    expect(resolveImport('app/x/page.tsx', './styles.css', exists)).toBeNull();
    expect(resolveImport('app/x/page.tsx', '@/lib/missing', exists)).toBeNull();
  });

  it("resolves as Next.js does: a .js specifier to its .ts file, '.' and '..' to an index, .tsx before .ts", () => {
    const files = new Set(['lib/s.ts', 'lib/index.ts', 'app/x/index.tsx', 'lib/both.ts', 'lib/both.tsx']);
    const exists = (path: string) => files.has(path);

    expect(resolveImport('lib/a.ts', './s.js', exists)).toBe('lib/s.ts');
    expect(resolveImport('lib/a.ts', '.', exists)).toBe('lib/index.ts');
    expect(resolveImport('app/x/y/page.tsx', '..', exists)).toBe('app/x/index.tsx');
    expect(resolveImport('lib/a.ts', './both', exists)).toBe('lib/both.tsx');
  });

  it('reads what a file takes at run time: imports and re-exports, without types', () => {
    const found = importsOf(
      program(
        [
          "import Default, { a, type B, C as D } from './one';",
          "import type { E } from './two';",
          "import * as all from './three';",
          "import './four';",
          "export { f, type G } from './five';",
          "export type { H } from './six';",
          "export * from './seven';",
          "export * as eight from './eight';",
          "export const later = () => import('./nine');",
          'export const computed = (name: string) => import(name);',
        ].join('\n'),
      ),
    ).map(({ source, names, dynamic }) => [source, names, dynamic ?? false]);

    expect(found).toEqual([
      ['./one', ['default', 'a', 'C'], false],
      ['./three', ['*'], false],
      ['./four', [], false],
      ['./five', ['f'], false],
      ['./seven', ['*'], false],
      ['./eight', ['*'], false],
      ['./nine', [], true],
    ]);
  });

  it('takes a component from a client file: a function, a class, a component call or a PascalCase member', () => {
    const files: Record<string, string> = {
      'components/c.tsx': [
        "'use client';",
        "import { Root as RadixRoot } from '@radix-ui/react-dialog';",
        "import * as Primitive from '@radix-ui/react-dialog';",
        "import { Shared } from './shared';",
        "import { helper } from './values';",
        'export function Card() { return null; }',
        'export const Chip = () => null;',
        'export const Memoed = memo(() => null);',
        'export const Wrapped = React.forwardRef(() => null);',
        "export const Later = dynamic(() => import('./later'));",
        'export const SettingContext = createContext(null);',
        'export class Old extends Component {}',
        'export const Dialog = Primitive.Root;',
        'export const Inner = () => null;',
        'export const Root = Inner;',
        'const Local = () => null;',
        'export { Local as Renamed, RadixRoot as Radix, Shared };',
        "export { Elsewhere } from './elsewhere';",
        "export { Content } from '@radix-ui/react-dialog';",
        "export const KEY_SAVED_PARAM = 'saved';",
        "export const Labels = { a: 'A' };",
        "export const Frozen = Object.freeze({ a: 'A' });",
        'export const Schema = z.object({});',
        "export enum Kind { A = 'a' }",
        'export namespace Space { export const a = 1; }',
        'export const hasStars = () => true;',
        'export { helper as Helper };',
        "export { Values } from './values';",
        'export default function Page() { return null; }',
      ].join('\n'),
      'components/shared.tsx': 'export const Shared = () => null;',
      'components/elsewhere.tsx': 'export function Elsewhere() { return null; }',
      'components/values.ts': "export const helper = () => 1;\nexport const Values = { a: 'A' };",
      'components/object-default.tsx': "'use client';\nexport default { a: 1 };",
      'components/star.tsx': "'use client';\nexport * from './elsewhere';\nexport * from './values';",
    };
    const ctx = {
      programOf: (file: string) => ({ source: files[file], program: parseAst(files[file], { lang: 'tsx' }) }),
      resolve: (from: string, specifier: string) =>
        resolveImport(from, specifier, (path: string) => Object.hasOwn(files, path)),
    };
    const component = (name: string, file = 'components/c.tsx') => isComponentExport(file, name, ctx);

    const components = ['Card', 'Chip', 'Memoed', 'Wrapped', 'Later', 'SettingContext', 'Old', 'Dialog', 'Root'];
    for (const name of [...components, 'Renamed', 'Radix', 'Shared', 'Elsewhere', 'Content', 'default']) {
      expect(component(name), name).toBe(true);
    }
    const values = ['KEY_SAVED_PARAM', 'Labels', 'Frozen', 'Schema', 'Kind', 'Space', 'hasStars', 'Helper', 'Values'];
    for (const name of values) {
      expect(component(name), name).toBe(false);
    }
    expect(component('default', 'components/object-default.tsx')).toBe(false);
    expect(component('Elsewhere', 'components/star.tsx')).toBe(true);
    expect(component('Values', 'components/star.tsx')).toBe(false);
  });

  it("flags a value a server file takes from a 'use client' file, with the line and the fix", () => {
    const found = problems({
      'app/my/agent/page.tsx': "import { AgentPages } from './agent-pages';\nexport default AgentPages;",
      'app/my/agent/agent-pages.tsx': [
        "import type { ReactNode } from 'react';",
        "import { KEY_SAVED_PARAM, KeySaved } from '@/components/key-saved';",
        'export const AgentPages = () => KEY_SAVED_PARAM;',
      ].join('\n'),
      'components/key-saved.tsx': [
        "'use client';",
        "export const KEY_SAVED_PARAM = 'saved';",
        'export function KeySaved() { return null; }',
      ].join('\n'),
    });

    expect(found).toEqual([
      "app/my/agent/agent-pages.tsx:2: `KEY_SAVED_PARAM` comes from components/key-saved.tsx, a 'use client' file; on the server it is a client reference, not the value. Fix: move it to a file without 'use client' (under lib/) and import it from there.",
    ]);
  });

  it("flags a re-export of a client value, and a namespace import or export * of a 'use client' file", () => {
    const found = problems({
      'app/page.tsx': [
        "export { keyOf } from '@/components/player';",
        "import * as player from '@/components/player';",
        "export * from '@/components/player';",
      ].join('\n'),
      'components/player.tsx': "'use client';\nexport const keyOf = () => 'k';",
    });

    expect(found.map((problem) => problem.split(' comes from')[0])).toEqual([
      'app/page.tsx:1: `keyOf`',
      'app/page.tsx:2: everything',
      'app/page.tsx:3: everything',
    ]);
  });

  it("stops at a 'use client' file, takes types and components, and follows server files to any depth", () => {
    const files = {
      'app/page.tsx': "import { View } from '@/components/view';\nexport default View;",
      'components/view.tsx': "import { Shell } from './shell';\nexport const View = Shell;",
      'components/shell.tsx': [
        "import { type Calls, Player } from './player';",
        "import type { Kind } from './player';",
        "import { helper } from './helper';",
        'export const Shell = Player;',
      ].join('\n'),
      'components/helper.ts': "import { deepValue } from './deep';\nexport const helper = deepValue;",
      'components/deep.tsx': "'use client';\nexport const deepValue = 1;",
      'components/player.tsx': [
        "'use client';",
        "import { clientOnly } from './client-only';",
        'export type Calls = {};',
        'export type Kind = string;',
        'export const Player = () => null;',
      ].join('\n'),
      // Imported by a client file only: its imports are the client's, not checked.
      'components/client-only.ts': "import { deepValue } from './deep';\nexport const clientOnly = deepValue;",
    };

    expect(problems(files).map((problem) => problem.split(':')[0])).toEqual(['components/helper.ts']);
  });

  it("follows import() to a server file, and takes a client file's import() as a component to render later", () => {
    const found = problems({
      'app/badge/route.ts': [
        "export async function GET() { const { seen } = await import('@/badge/seen'); return seen; }",
        "export const Later = dynamic(() => import('@/components/player'));",
      ].join('\n'),
      'badge/seen.ts': "import { keyOf } from '@/components/player';\nexport const seen = keyOf;",
      'components/player.tsx': "'use client';\nexport const keyOf = () => 'k';\nexport default function Player() {}",
    });

    expect(found.map((problem) => problem.split(' comes from')[0])).toEqual(['badge/seen.ts:1: `keyOf`']);
  });

  it('checks nothing outside the server graph: a file reached from no entry is not walked', () => {
    expect(
      problems({
        'components/orphan.tsx': "import { keyOf } from './player';\nexport const x = keyOf;",
        'components/player.tsx': "'use client';\nexport const keyOf = () => 'k';",
      }),
    ).toEqual([]);
  });
});

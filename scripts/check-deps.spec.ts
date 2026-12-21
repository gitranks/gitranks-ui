import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { crossesRoute, cruiseFiles, findingsOf, isScanned, problemsOf, unnamedFoldersOf } from './check-deps.mjs';

/** The findings of a small tree of its own: each file's imports, one line each. */
async function findingsIn(tree: Record<string, string[]>) {
  const root = mkdtempSync(join(tmpdir(), 'check-deps-'));
  try {
    writeFileSync(join(root, 'tsconfig.json'), '{ "compilerOptions": { "paths": { "@/*": ["./*"] } } }');
    for (const [file, imports] of Object.entries(tree)) {
      mkdirSync(dirname(join(root, file)), { recursive: true });
      writeFileSync(join(root, file), `${imports.join('\n')}\nexport type A = 1;\n`);
    }
    return findingsOf(await cruiseFiles(Object.keys(tree).filter(isScanned), root));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

const from = (path: string) => `import type { A } from '${path}';`;

describe('check-deps', () => {
  it('scans production files of the layers', () => {
    expect(isScanned('lib/learn/paths.ts')).toBe(true);
    expect(isScanned('proxy.ts')).toBe(true);
    expect(isScanned('auth.config.ts')).toBe(true);
    expect(isScanned('lib/cache/handler.cjs')).toBe(true);
    expect(isScanned('lib/repo/data.json')).toBe(false);
    expect(isScanned('lib/learn/paths.spec.ts')).toBe(false);
    expect(isScanned('lib/learn/__fixtures__/a.ts')).toBe(false);
    expect(isScanned('components/pulse/pulse.fixtures.ts')).toBe(false);
    expect(isScanned('types/next-auth.d.ts')).toBe(false);
    expect(isScanned('scripts/a.ts')).toBe(false);
    expect(isScanned('codegen.ts')).toBe(false);
  });

  it('refuses an import from a higher layer, type-only ones too, and takes the others', async () => {
    const findings = await findingsIn({
      'app/x/page.tsx': [from('@/components/c'), from('@/lib/learn/a')],
      'components/c.tsx': [from('@/app/x/page'), from('@/utils/u')],
      'lib/learn/a.ts': [from('@/components/c'), from('@/badge/b')],
      'badge/b.ts': [from('@/utils/u')],
      'utils/u.ts': [from('@/auth'), from('@/types/t')],
      'types/t.ts': [],
      'auth.ts': [],
      'proxy.ts': [from('@/lib/learn/a')],
    });
    expect(findings.filter((finding) => finding.startsWith('layer'))).toEqual([
      'layer: components/c.tsx -> app/x/page.tsx',
      'layer: lib/learn/a.ts -> components/c.tsx',
      'layer: utils/u.ts -> auth.ts',
    ]);
  });

  it('keeps a route’s components to the route, whatever its groups', async () => {
    const findings = await findingsIn({
      'app/a/[id]/components/own.tsx': [],
      'app/a/page.tsx': [from('./[id]/components/own')],
      'app/b/page.tsx': [from('@/app/a/[id]/components/own')],
      'app/(one)/c/components/part.tsx': [],
      'app/(two)/c/page.tsx': [from('@/app/(one)/c/components/part')],
      'app/(two)/d/page.tsx': [from('@/app/(one)/c/components/part')],
      'app/@modal/e/page.tsx': [from('@/app/a/[id]/components/own')],
      'app/components/landing/hero.tsx': [],
      'app/f/page.tsx': [from('@/app/components/landing/hero')],
      'design/screens/a.tsx': [from('@/app/a/[id]/components/own')],
    });
    expect(findings).toEqual([
      'route-private: app/(two)/d/page.tsx -> app/(one)/c/components/part.tsx',
      'route-private: app/@modal/e/page.tsx -> app/a/[id]/components/own.tsx',
      'route-private: app/b/page.tsx -> app/a/[id]/components/own.tsx',
    ]);
  });

  it('knows a route by its address, not by its groups, slots and intercepting folders', () => {
    const part = 'app/a/components/p.tsx';
    for (const file of [
      'app/a/page.tsx',
      'app/a/[id]/page.tsx',
      'app/(g)/a/layout.tsx',
      'app/@modal/(.)a/page.tsx',
      'app/(g)/@m/a/page.tsx',
      'design/s.tsx',
    ]) {
      expect(crossesRoute(file, part)).toBe(false);
    }
    for (const file of [
      'app/page.tsx',
      'app/layout.tsx',
      'app/(g)/layout.tsx',
      'app/@modal/default.tsx',
      'app/b/page.tsx',
      'app/components/c.tsx',
      'proxy.ts',
    ]) {
      expect(crossesRoute(file, part)).toBe(true);
    }
    expect(crossesRoute('app/[slug]/page.tsx', 'app/[slug]/components/p.tsx')).toBe(false);
    expect(crossesRoute('app/[...all]/page.tsx', 'app/[...all]/components/p.tsx')).toBe(false);
    expect(crossesRoute('app/@modal/(.)a/page.tsx', 'app/@modal/(.)a/components/p.tsx')).toBe(false);
    expect(crossesRoute('app/feed/(..)a/page.tsx', part)).toBe(false);
    expect(crossesRoute('app/feed/b/(...)a/page.tsx', part)).toBe(false);
    expect(crossesRoute('app/feed/(.)a/page.tsx', part)).toBe(true);
    // The parts of a group, or of `app/` itself, are for what stands under it.
    expect(crossesRoute('app/(g)/b/page.tsx', 'app/(g)/components/p.tsx')).toBe(false);
    expect(crossesRoute('app/b/page.tsx', 'app/(g)/components/p.tsx')).toBe(true);
    expect(crossesRoute('app/b/page.tsx', 'app/components/p.tsx')).toBe(false);
    expect(crossesRoute('proxy.ts', 'app/components/p.tsx')).toBe(true);
  });

  it('reads every form of import, and every file whatever the marks in its path', async () => {
    const page = 'app/(g)/a/[[...slug]]/page.tsx';
    const forms = [
      "export type { A } from '@/components/c1';",
      "export type * from '@/components/c2';",
      "export type * as N from '@/components/c3';",
      "export { type A as B } from '../components/c4';",
      "type C = Promise<import('@/components/c5').A>;",
      "const load = () => import('@/components/c6');",
      "import '@/components/c7';",
    ];
    const parts = Object.fromEntries(forms.map((_, index) => [`components/c${index + 1}.tsx`, []]));
    const findings = await findingsIn({
      ...parts,
      'lib/a.ts': forms,
      'app/b/components/own.tsx': [],
      [page]: [from('@/app/b/components/own')],
    });
    expect(findings).toEqual([
      ...forms.map((_, index) => `layer: lib/a.ts -> components/c${index + 1}.tsx`),
      `route-private: ${page} -> app/b/components/own.tsx`,
    ]);
  });

  it('refuses an import that does not resolve or leaves the layers, and leaves fixtures aside', async () => {
    const findings = await findingsIn({
      'lib/a.ts': [from('@/lib/gone'), from('../scripts/tool'), from('some-package')],
      'scripts/tool.ts': [],
      'components/c.tsx': [],
      'lib/learn/__fixtures__/f.ts': [from('@/components/c')],
      'design/s.tsx': [from('@/lib/learn/__fixtures__/f')],
      'utils/u.ts': [from('@/lib/learn/__fixtures__/f'), from('@/lib/t')],
      'lib/t.d.ts': [],
    });
    expect(findings).toEqual([
      'layer: utils/u.ts -> lib/learn/__fixtures__/f.ts',
      'layer: utils/u.ts -> lib/t.d.ts',
      'outside: lib/a.ts -> scripts/tool.ts',
      'unresolved: lib/a.ts -> @/lib/gone',
    ]);
  });

  it('names a folder under lib that is on neither list', () => {
    expect(
      unnamedFoldersOf(['lib/learn/a.ts', 'lib/cache/a.ts', 'lib/consts.ts', 'lib/new/a.ts', 'lib/new/b.ts']),
    ).toEqual(['new']);
  });

  it('keeps shared folders under lib free of domains, the aggregators and named sign-in imports aside', async () => {
    const findings = await findingsIn({
      'lib/workspace/paths.ts': [],
      'lib/workspace/other.ts': [],
      'lib/cache/tags.ts': [from('@/lib/workspace/paths')],
      'lib/consts.ts': [from('@/lib/workspace/paths')],
      'lib/sitemap/all.ts': [from('@/lib/workspace/paths')],
      'lib/auth/light-sign-in.ts': [from('@/lib/workspace/paths'), from('@/lib/workspace/other')],
      'lib/auth/viewer.ts': [from('@/lib/workspace/paths')],
      'lib/learn/a.ts': [from('@/lib/workspace/paths'), from('@/lib/cache/tags')],
    });
    expect(findings).toEqual([
      'infrastructure: lib/auth/light-sign-in.ts -> lib/workspace/other.ts',
      'infrastructure: lib/auth/viewer.ts -> lib/workspace/paths.ts',
      'infrastructure: lib/cache/tags.ts -> lib/workspace/paths.ts',
      'infrastructure: lib/consts.ts -> lib/workspace/paths.ts',
    ]);
  });

  it('keeps the course kernel free of domains, and the workspace of products but for the addresses of Learn', async () => {
    const findings = await findingsIn({
      'lib/learn/learn-links.ts': [],
      'lib/learn/paths.ts': [],
      'lib/repo/a.ts': [],
      'components/build/door.tsx': [],
      'components/profile-link/a.tsx': [],
      'components/shared/kbd.tsx': [],
      'lib/course-kit/player.ts': [from('@/lib/learn/paths')],
      'components/course-kit/player.tsx': [
        from('@/lib/course-kit/player'),
        from('@/lib/repo/a'),
        from('@/components/profile-link/a'),
        from('@/components/shared/kbd'),
      ],
      'components/workspace/a.tsx': [
        from('@/components/course-kit/player'),
        from('@/components/build/door'),
        from('@/lib/learn/learn-links'),
        from('@/lib/learn/paths'),
        from('@/lib/repo/a'),
      ],
    });
    expect(findings).toEqual([
      'course-kit: components/course-kit/player.tsx -> components/profile-link/a.tsx',
      'course-kit: components/course-kit/player.tsx -> lib/repo/a.ts',
      'infrastructure: lib/course-kit/player.ts -> lib/learn/paths.ts',
      'workspace: components/workspace/a.tsx -> components/build/door.tsx',
      'workspace: components/workspace/a.tsx -> lib/learn/paths.ts',
    ]);
  });

  it('refuses a cycle of any length and names it once', async () => {
    const findings = await findingsIn({
      'lib/learn/b.ts': [from('./c')],
      'lib/learn/c.ts': [from('./a')],
      'lib/learn/a.ts': [from('./b')],
    });
    expect(findings).toEqual(['cycle: lib/learn/a.ts -> lib/learn/b.ts -> lib/learn/c.ts -> lib/learn/a.ts']);
    expect(
      await findingsIn({
        'lib/a.ts': ["export type { A as B } from './b';"],
        'lib/b.ts': ["import type { B } from './a';"],
      }),
    ).toEqual(['cycle: lib/a.ts -> lib/b.ts -> lib/a.ts']);
  });

  it('fails a finding the list lacks and an entry no longer found', () => {
    expect(problemsOf(['layer: a -> b', 'layer: c -> d'], ['layer: a -> b', 'layer: e -> f'])).toEqual([
      'layer: c -> d',
      'no longer found, remove it from deps-ratchet.json: layer: e -> f',
    ]);
  });
});

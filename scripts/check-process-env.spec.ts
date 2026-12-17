import { describe, expect, it } from 'vitest';

import { isChecked, namesOf, problemsOf } from './check-process-env.mjs';

describe('check-process-env', () => {
  it('reads source files, not the env modules, tooling, specs, fixtures or generated types', () => {
    expect(isChecked('lib/a.ts')).toBe(true);
    expect(isChecked('app/page.tsx')).toBe(true);
    expect(isChecked('auth.config.ts')).toBe(true);
    expect(isChecked('lib/env.ts')).toBe(false);
    expect(isChecked('lib/env.public.ts')).toBe(false);
    expect(isChecked('lib/environment.ts')).toBe(true);
    for (const tooling of [
      'next.config.ts',
      'codegen.ts',
      'scripts/x.mjs',
      'guides/a.ts',
      'lib/figma/download-icons.ts',
      'vitest.config.mts',
      'design/vitest.config.mts',
      'design/setup.tsx',
      'postcss.config.mjs',
    ]) {
      expect(isChecked(tooling), tooling).toBe(false);
    }
    expect(isChecked('lib/a.spec.ts')).toBe(false);
    expect(isChecked('lib/__fixtures__/a.ts')).toBe(false);
    expect(isChecked('types/generated/graphql.ts')).toBe(false);
    expect(isChecked('README.md')).toBe(false);
  });

  it('names what a text reads, but NODE_ENV and NEXT_PHASE', () => {
    expect(
      namesOf('const a = process.env.NEXT_PUBLIC_URI; const b = process.env.B ?? process.env.NEXT_PUBLIC_URI;'),
    ).toEqual(['B', 'NEXT_PUBLIC_URI']);
    expect(namesOf("process.env.NODE_ENV === 'production' && process.env.NEXT_PHASE")).toEqual([]);
    expect(namesOf('process.env.NODE_ENV_EXTRA')).toEqual(['NODE_ENV_EXTRA']);
    expect(namesOf("process?.env.A; process['env'].B; process.env?.C")).toEqual(['A', 'B', 'C']);
    expect(namesOf('const myprocess.envelope = 1;')).toEqual([]);
  });

  it('names any other read `*`', () => {
    expect(namesOf('const a = process.env[NAME];')).toEqual(['*']);
    expect(namesOf('f(process.env);')).toEqual(['*']);
    expect(namesOf('const { env } = process; env.SECRET;')).toEqual(['*']);
    expect(namesOf("import { env } from 'node:process';")).toEqual(['*']);
  });

  it('fails a new reader, a new name in a listed file, a dropped name still listed, or a file that reads nothing now', () => {
    const names = {
      'new.ts': ['A'],
      'grew.ts': ['A', 'B'],
      'same.ts': ['A'],
      'shrank.ts': ['A'],
      'done.ts': [],
      'clean.ts': [],
    };
    const ratchet = { 'grew.ts': ['A'], 'same.ts': ['A'], 'shrank.ts': ['A', 'B'], 'done.ts': ['A'], 'gone.ts': ['A'] };
    expect(problemsOf(names, ratchet)).toEqual([
      'new.ts: reads A from process.env: read it through lib/env.ts or lib/env.public.ts',
      'grew.ts: reads B from process.env, not listed: read it through lib/env.ts',
      'shrank.ts: no longer reads B: remove it from process-env-ratchet.json',
      'done.ts: listed but reads nothing now, remove it from process-env-ratchet.json',
      'gone.ts: listed but reads nothing now, remove it from process-env-ratchet.json',
    ]);
  });
});

import { describe, expect, it } from 'vitest';

import { isChecked, problemsOf, readsOf } from './check-process-env.mjs';

describe('check-process-env', () => {
  it('reads source files, not the env modules, tooling, specs, fixtures or generated types', () => {
    expect(isChecked('lib/a.ts')).toBe(true);
    expect(isChecked('app/page.tsx')).toBe(true);
    expect(isChecked('auth.config.ts')).toBe(true);
    expect(isChecked('lib/env.ts')).toBe(false);
    expect(isChecked('lib/env.public.ts')).toBe(false);
    expect(isChecked('lib/environment.ts')).toBe(true);
    expect(isChecked('next.config.ts')).toBe(false);
    expect(isChecked('codegen.ts')).toBe(false);
    expect(isChecked('scripts/x.mjs')).toBe(false);
    expect(isChecked('lib/figma/download-icons.ts')).toBe(false);
    expect(isChecked('lib/a.spec.ts')).toBe(false);
    expect(isChecked('lib/__fixtures__/a.ts')).toBe(false);
    expect(isChecked('types/generated/graphql.ts')).toBe(false);
    expect(isChecked('README.md')).toBe(false);
  });

  it('counts every read but NODE_ENV and NEXT_PHASE', () => {
    expect(readsOf('const a = process.env.NEXT_PUBLIC_URI;')).toBe(1);
    expect(readsOf('const a = process.env[NAME]; f(process.env);')).toBe(2);
    expect(readsOf("process.env.NODE_ENV === 'production' && process.env.NEXT_PHASE")).toBe(0);
    expect(readsOf('process.env.NODE_ENV_EXTRA')).toBe(1);
    expect(readsOf('const myprocess.envelope = 1;')).toBe(0);
  });

  it('fails a new reader, a listed one past or under its ceiling, or one that reads nothing now', () => {
    const counts = { 'new.ts': 1, 'grew.ts': 3, 'same.ts': 2, 'shrank.ts': 1, 'done.ts': 0, 'clean.ts': 0 };
    const ratchet = { 'grew.ts': 2, 'same.ts': 2, 'shrank.ts': 2, 'done.ts': 1, 'gone.ts': 1 };
    expect(problemsOf(counts, ratchet)).toEqual([
      'new.ts: reads process.env 1×: read it through lib/env.ts or lib/env.public.ts',
      'grew.ts: reads process.env 3×, over its listed 2: read the new ones through lib/env.ts',
      'shrank.ts: reads process.env 1×, under its listed 2: set its ceiling to 1 in process-env-ratchet.json',
      'done.ts: listed but reads nothing now, remove it from process-env-ratchet.json',
      'gone.ts: listed but reads nothing now, remove it from process-env-ratchet.json',
    ]);
  });
});

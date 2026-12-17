import { describe, expect, it } from 'vitest';

import { findingsOf, problemsOf } from './check-knip.mjs';

const report = {
  issues: [
    { file: 'lib/a.ts', files: [], exports: [{ name: 'b' }, { name: 'a' }], types: [{ name: 'T' }] },
    { file: 'lib/b.ts', duplicates: [[{ name: 'x' }, { name: 'y' }]] },
    { file: 'package.json', dependencies: [{ name: 'left-pad' }] },
    { file: 'lib/gone.ts', files: [{ name: 'lib/gone.ts' }] },
  ],
};

describe('check-knip', () => {
  it('splits a report into findings that fail at once and findings the list may hold', () => {
    expect(findingsOf(report)).toEqual({
      fatal: ['dependencies: package.json left-pad', 'files: lib/gone.ts lib/gone.ts'],
      listed: { 'lib/a.ts': { exports: ['a', 'b'], types: ['T'] }, 'lib/b.ts': { duplicates: ['x|y'] } },
    });
  });

  it('passes the listed findings, fails a new one, and fails a listed one that is gone', () => {
    const { listed } = findingsOf(report);
    expect(problemsOf({ fatal: [], listed }, listed)).toEqual([]);
    expect(problemsOf({ fatal: [], listed }, { 'lib/a.ts': { exports: ['a', 'b', 'c'], types: ['T'] } })).toEqual([
      'not allowed: duplicates: lib/b.ts x|y',
      'no longer found, remove it from knip-ratchet.json: exports: lib/a.ts c',
    ]);
    expect(problemsOf({ fatal: ['files: lib/gone.ts'], listed: {} }, {})).toEqual(['files: lib/gone.ts']);
  });
});

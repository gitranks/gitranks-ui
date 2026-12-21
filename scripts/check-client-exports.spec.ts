import { describe, expect, it } from 'vitest';
import { parseAst } from 'vitest/node';

import { isChecked, problemsOf } from './check-client-exports.mjs';

/** The names flagged in `a.tsx`, a `'use client'` file, beside the other files given. */
function flagged(source: string, others: Record<string, string> = {}) {
  const files: Record<string, string> = { 'components/x/a.tsx': `'use client';\n${source}`, ...others };
  const { problems } = problemsOf(Object.keys(files), {
    read: (path: string) => files[path] ?? '',
    exists: (path: string) => path in files,
    parse: parseAst,
  });
  return problems.map(({ name }: { name: string }) => name);
}

describe('check-client-exports', () => {
  it.each([
    ['a function', 'export function rowOf() {}', 'rowOf'],
    ['an async function', 'export async function readRow() {}', 'readRow'],
    ['an arrow', 'export const rowOf = () => 1;', 'rowOf'],
    ['a default function', 'export default function rowOf() {}', 'rowOf'],
    ['a default arrow', 'export default () => 1;', 'default'],
    ['a name exported apart', 'const rowOf = () => 1;\nexport { rowOf };', 'rowOf'],
    ['a function given to a call', 'export const ask = debounce(() => 1);', 'ask'],
    ['a bound function', 'function a() {}\nexport const ask = a.bind(null, 1);', 'ask'],
    ['one of two functions', 'export const ask = x ? () => 1 : () => 2;', 'ask'],
    ['an object with a method', 'export const store = { get() { return 1; } };', 'store'],
    ['a constant that holds functions', 'export const LABELS = { a: (n: number) => n };', 'LABELS'],
    ['a pattern', 'export const { start } = timer;', 'start'],
  ])('flags %s', (_, source, name) => {
    expect(flagged(source)).toEqual([name]);
  });

  it.each([
    ['a component', 'export function Row() {}\nexport const Cell = memo(() => null);\nexport default Row;'],
    ['a component loaded later', "export default dynamic(() => import('./b'));"],
    ['a wrapped default component', 'const Row = () => null;\nexport default memo(Row);'],
    ['a one-letter component', 'export const P = () => null;'],
    ['a hook', 'export const useRow = () => 1;'],
    ['a type', 'export type rowOf = () => void;\nexport interface a { b(): void }'],
    [
      'a constant',
      "export const ROWS = [1, 2];\nexport const label = 'a';\nexport const ids = ROWS.map((row) => row + 1);",
    ],
    ['a component under the default name', 'function RowError() {}\nexport { RowError as default };'],
    [
      'a constant that holds components and hooks',
      'const Row = () => null;\nconst useRow = () => 1;\nexport const PARTS = { a: Row, b: [Row], useRow };',
    ],
    ['what is not exported', 'function rowOf() {}\nexport const Row = () => rowOf();'],
  ])('leaves %s alone', (_, source) => {
    expect(flagged(source)).toEqual([]);
  });

  describe("a hook's own module", () => {
    const at = (file: string, source: string) =>
      problemsOf([file], {
        read: () => `'use client';\n${source}`,
        exists: () => false,
        parse: parseAst,
      }).problems.map(({ name }) => name);
    const hook = 'export function useRow() {\n  return ask();\n}\n';
    const kept = `const reads = new Map();\nexport function ask() { return reads.get('a'); }\n${hook}`;

    it('may export what reads or clears the state its hook keeps', () => {
      expect(at('lib/x/use-row.ts', `${kept}export function forget() { reads.clear(); }`)).toEqual([]);
      expect(
        at(
          'lib/x/row.ts',
          'let row = null;\nexport const useRow = () => row;\nexport const reset = () => { row = null; };',
        ),
      ).toEqual([]);
      expect(at('lib/x/row.ts', `${kept}export const askAgain = () => ask();`)).toEqual([]);
    });

    it.each([
      ['a function that keeps nothing', 'export const rowOf = () => 1;', ['rowOf']],
      ['a function on state no hook reads', 'let other = 1;\nexport const next = () => ++other;', ['next']],
      [
        'a function on a constant set',
        "const KINDS = new Set(['a']);\nexport const useKind = (k: string) => KINDS.has(k);\nexport const isKind = (k: string) => KINDS.has(k);",
        ['isKind'],
      ],
      ['a parameter named like the state', 'export const rowOf = (reads: string) => reads;', ['rowOf']],
      ['a property named like the state', 'export const rowOf = (a: { reads: string }) => a.reads;', ['rowOf']],
    ])('flags %s', (_, source, names) => {
      expect(at('lib/x/use-row.ts', `${kept}${source}`)).toEqual(names);
    });

    it('is no file with markup and no file without a hook', () => {
      expect(at('components/x/row.tsx', kept)).toEqual(['ask']);
      expect(at('lib/x/row.ts', kept.replaceAll('useRow', 'theRow'))).toEqual(['ask', 'theRow']);
    });
  });

  it('follows a name to the file it comes from', () => {
    const lib = { 'lib/x/b.ts': 'export function rowOf() {}\nexport const SIZE = 1;' };
    expect(flagged("export { rowOf, SIZE } from '@/lib/x/b';", lib)).toEqual(['rowOf']);
    expect(flagged("export * from '@/lib/x/b';", lib)).toEqual(['rowOf']);
  });

  it('judges a default sent on by its name in its own file', () => {
    const from = (source: string) => flagged("export { default } from '@/lib/x/b';", { 'lib/x/b.ts': source });
    expect(from('export default function RowError() {}')).toEqual([]);
    expect(from('export default function rowOf() {}')).toEqual(['rowOf']);
  });

  it("reads only 'use client' files", () => {
    expect(
      problemsOf(['lib/a.ts'], { read: () => 'export function a() {}', exists: () => false, parse: parseAst }),
    ).toEqual({ problems: [], client: 0 });
  });

  it('leaves out specs, fixtures and stock components', () => {
    expect(['components/x/a.tsx', 'app/a/b.tsx', 'lib/x/use-a.ts'].filter(isChecked)).toHaveLength(3);
    expect(
      ['components/x/a.spec.tsx', 'components/ui/button.tsx', 'lib/x/a.fixtures.ts', 'design/screens/a.tsx'].filter(
        isChecked,
      ),
    ).toEqual([]);
  });
});

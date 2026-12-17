import { describe, expect, it } from 'vitest';

import { BINARY, findingsOf, forbiddenOf, problemsIn } from './check-public.mjs';

describe('check-public', () => {
  it('reads the words of the setting, lower-cased, split on commas and white space', () => {
    expect([...forbiddenOf(' Alpha,beta\ngamma  ')]).toEqual(['alpha', 'beta', 'gamma']);
    expect(forbiddenOf(undefined).size).toBe(0);
  });

  it('matches an entry between non-alphanumeric characters, dotted and hyphenated entries whole', () => {
    const forbidden = forbiddenOf('secretword,10.1.2.3,host-a');
    expect(findingsOf('see owner/SecretWord#3', forbidden)).toEqual([{ line: 1, column: 11 }]);
    expect(findingsOf('url: http://10.1.2.3:80/x', forbidden)).toEqual([{ line: 1, column: 13 }]);
    expect(findingsOf('ssh host-a.internal', forbidden)).toEqual([{ line: 1, column: 5 }]);
    expect(findingsOf('host-ab and 110.1.2.3 and secretwords', forbidden)).toEqual([]);
  });

  it('splits camelCase identifiers before matching', () => {
    expect(findingsOf('const secretwordUrl = 1', forbiddenOf('secretword'))).toEqual([{ line: 1, column: 1 }]);
  });

  it('finds a listed word whatever its case or surroundings, with its line and column', () => {
    const forbidden = forbiddenOf('secretword');
    expect(findingsOf('fine\nsee owner/SecretWord#3\n', forbidden)).toEqual([{ line: 2, column: 11 }]);
    expect(findingsOf('a secretword-ui name', forbidden)).toEqual([{ line: 1, column: 3 }]);
    expect(findingsOf('secretwords and notsecretword', forbidden)).toEqual([]);
  });

  it('checks text files, SVG included, and skips binary types and files with a zero byte', () => {
    const files: Record<string, string> = {
      'root/a.ts': 'const x = "secretword";',
      'root/b.svg': '<svg><title>secretword</title></svg>',
      'root/c.png': 'secretword',
      'root/d.bin': 'secretword\0',
      'root/e.md': 'nothing here',
    };
    const problems = problemsIn(
      'root',
      ['a.ts', 'b.svg', 'c.png', 'd.bin', 'e.md'],
      forbiddenOf('secretword'),
      (path) => {
        const text = files[path.replaceAll('\\', '/')];
        if (text === undefined) throw new Error(`unexpected read: ${path}`);
        return text;
      },
    );
    expect(problems.map((problem) => problem.split(' ')[0])).toEqual(['a.ts:1:12', 'b.svg:1:13']);
    expect(BINARY.test('x.svg')).toBe(false);
  });
});

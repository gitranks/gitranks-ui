import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { highlightedOf, plainCodeOf } from './code-tokens';
import { highlightCodes } from './highlight';

const text = (lines: { text: string }[][]) => lines.map((line) => line.map((token) => token.text).join(''));

describe('highlightCodes', () => {
  it('highlights every language of a course, keeping each line’s text', async () => {
    const codes = [
      { language: 'python', code: 'def f(x):\n    return x + 1\n' },
      { language: 'go', code: 'func f(x int) int {\n\treturn x + 1\n}\n' },
      { language: 'ruby', code: "puts 'hi'" },
    ];
    const highlighted = await highlightCodes(codes);
    expect(highlighted.map((code) => code.language)).toEqual(['python', 'go', 'ruby']);
    expect(text(highlighted[0].lines)).toEqual(['def f(x):', '    return x + 1']);
    expect(text(highlighted[1].lines)).toEqual(['func f(x int) int {', '\treturn x + 1', '}']);
    // A keyword has its colours, in both themes.
    const def = highlighted[0].lines[0][0];
    expect(def.text).toBe('def');
    expect(def.light).toMatch(/^#[0-9a-f]{6}$/);
    expect(def.dark).toMatch(/^#[0-9a-f]{6}$/);
  }, 20_000);

  it('joins neighbours of one colour, and leaves the theme’s own text colour out', async () => {
    const [code] = await highlightCodes([{ language: 'python', code: 'x = 1' }]);
    for (let index = 1; index < code.lines[0].length; index++) {
      const [before, token] = [code.lines[0][index - 1], code.lines[0][index]];
      expect(before.light === token.light && before.dark === token.dark).toBe(false);
    }
  }, 20_000);

  it('highlights shell commands', async () => {
    const [code] = await highlightCodes([{ language: 'shell', code: 'git commit -m "Fix it"  # a comment\n' }]);
    expect(code.language).toBe('shell');
    expect(text(code.lines)).toEqual(['git commit -m "Fix it"  # a comment']);
    expect(code.lines[0].length).toBeGreaterThan(1);
  }, 20_000);

  it('highlights Swift and Kotlin', async () => {
    const codes = [
      { language: 'swift', code: 'let total = 3 // items\n' },
      { language: 'kotlin', code: 'val total = 3 // items\n' },
    ];
    const highlighted = await highlightCodes(codes);
    expect(highlighted.map((code) => code.language)).toEqual(['swift', 'kotlin']);
    for (const [index, code] of highlighted.entries()) {
      expect(text(code.lines)).toEqual([codes[index].code.trimEnd()]);
      expect(code.lines[0].length).toBeGreaterThan(1);
    }
  }, 20_000);

  it('highlights C#: a record, a string with values in it and an await', async () => {
    const lines = ['record Point(int X, int Y);', 'var text = $"{await Load()} points"; // a comment'];
    const [code] = await highlightCodes([{ language: 'csharp', code: `${lines.join('\n')}\n` }]);
    expect(code.language).toBe('csharp');
    expect(text(code.lines)).toEqual(lines);
    expect(code.lines[0].length).toBeGreaterThan(1);
  }, 20_000);

  it('highlights C++: templates, a raw string and an attribute', async () => {
    const lines = [
      '#include <vector>',
      'template <typename T>',
      '[[nodiscard]] T first(const std::vector<T>& v) {',
      '  const char* raw = R"(a "b")";  // a comment',
      '  return raw ? v.at(0) : T{};',
      '}',
    ];
    const [code] = await highlightCodes([{ language: 'cpp', code: `${lines.join('\n')}\n` }]);
    expect(code.language).toBe('cpp');
    expect(text(code.lines)).toEqual(lines);
    for (const line of code.lines.slice(0, 5)) expect(line.length).toBeGreaterThan(1);
  }, 20_000);

  it('highlights TypeScript with JSX, telling the tags from the code', async () => {
    const [code] = await highlightCodes([{ language: 'tsx', code: 'const b = <button onClick={go}>Save</button>;\n' }]);
    expect(code.language).toBe('tsx');
    expect(text(code.lines)).toEqual(['const b = <button onClick={go}>Save</button>;']);
    // The tsx grammar colours both tag names alike, apart from the attribute; TypeScript's alone does not.
    const tags = code.lines[0].filter((token) => token.text.trim() === 'button');
    const attribute = code.lines[0].find((token) => token.text.trim() === 'onClick');
    expect(tags).toHaveLength(2);
    expect(tags[0].light).toMatch(/^#[0-9a-f]{6}$/);
    expect(tags[1].light).toBe(tags[0].light);
    expect(attribute?.light).not.toBe(tags[0].light);
  }, 20_000);

  it('sends a language it does not know as plain lines', async () => {
    const highlighted = await highlightCodes([{ language: 'cobol', code: 'DISPLAY "HI".\nSTOP RUN.' }]);
    expect(highlighted).toEqual([{ language: 'cobol', lines: [[{ text: 'DISPLAY "HI".' }], [{ text: 'STOP RUN.' }]] }]);
  });
});

describe('plainCodeOf and highlightedOf', () => {
  it('keeps an empty line as a line with no tokens', () => {
    expect(plainCodeOf({ language: 'python', code: 'a\n\nb\n' }).lines).toEqual([[{ text: 'a' }], [], [{ text: 'b' }]]);
  });

  it('falls back to the first language', () => {
    const codes = [plainCodeOf({ language: 'python', code: 'a' }), plainCodeOf({ language: 'go', code: 'b' })];
    expect(highlightedOf(codes, 'go')?.language).toBe('go');
    expect(highlightedOf(codes, 'rust')?.language).toBe('python');
    expect(highlightedOf([], 'go')).toBeNull();
  });
});

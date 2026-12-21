import { describe, expect, it } from 'vitest';

import { exampleLanguageOf } from './example-language';

describe('which language the examples show', () => {
  const languages = ['javascript', 'python', 'go'];

  it('shows the main language, else the last picked, else Python, else the first', () => {
    expect(exampleLanguageOf(languages, { main: 'go', picked: 'javascript' })).toBe('go');
    expect(exampleLanguageOf(languages, { main: 'rust', picked: 'javascript' })).toBe('javascript');
    expect(exampleLanguageOf(languages, { main: null, picked: 'ruby' })).toBe('python');
    expect(exampleLanguageOf(['go', 'rust'], { main: undefined, picked: null })).toBe('go');
    expect(exampleLanguageOf([], { main: 'go', picked: 'go' })).toBeNull();
  });
});

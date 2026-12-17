import { describe, expect, it } from 'vitest';

import {
  endSentence,
  escapeRegExp,
  lineSentence,
  linkSafeLine,
  oneLine,
  oneLineOrEmpty,
  pluralIntl,
  pluralRaw,
  pluralRawOrS,
  pluralToLocale,
  pluralToLocaleOrS,
  upperFirst,
} from './words';

/** Values outside the declared `number`, as an API's untyped JSON can send them. */
const loose = (value: unknown) => value as number;

describe('pluralToLocale', () => {
  it('says one for exactly 1 and many for anything else, zero included', () => {
    expect(pluralToLocale(1, 'star', 'stars')).toBe('1 star');
    expect(pluralToLocale(0, 'star', 'stars')).toBe('0 stars');
    expect(pluralToLocale(2, 'hero', 'heroes')).toBe('2 heroes');
    expect(pluralToLocale(-1, 'day', 'days')).toBe('-1 days');
    expect(pluralToLocale(1.5, 'hour', 'hours')).toBe('1.5 hours');
  });

  it('groups the digits the en-US way', () => {
    expect(pluralToLocale(1234, 'star', 'stars')).toBe('1,234 stars');
    expect(pluralToLocale(1234567, 'repo', 'repos')).toBe('1,234,567 repos');
    expect(pluralToLocale(999, 'repo', 'repos')).toBe('999 repos');
  });

  it('writes a value that is not a number by its own toLocaleString, and throws on null and undefined', () => {
    expect(pluralToLocale(loose('1234'), 'star', 'stars')).toBe('1234 stars');
    expect(pluralToLocale(loose(true), 'star', 'stars')).toBe('true stars');
    expect(() => pluralToLocale(loose(null), 'star', 'stars')).toThrow(TypeError);
    expect(() => pluralToLocale(loose(undefined), 'star', 'stars')).toThrow(TypeError);
  });

  it('has no default for many', () => {
    expect(pluralToLocale(2, 'star', undefined as unknown as string)).toBe('2 undefined');
  });
});

describe('pluralToLocaleOrS', () => {
  it('writes the count as pluralToLocale does', () => {
    expect(pluralToLocaleOrS(1, 'comment', 'comments')).toBe('1 comment');
    expect(pluralToLocaleOrS(1000, 'hero', 'heroes')).toBe('1,000 heroes');
    expect(pluralToLocaleOrS(loose('1234'), 'star')).toBe('1234 stars');
    expect(() => pluralToLocaleOrS(loose(null), 'star')).toThrow(TypeError);
  });

  it('adds an "s" when many is not given', () => {
    expect(pluralToLocaleOrS(1, 'comment')).toBe('1 comment');
    expect(pluralToLocaleOrS(0, 'comment')).toBe('0 comments');
    expect(pluralToLocaleOrS(3, 'comment', undefined)).toBe('3 comments');
  });
});

describe('pluralIntl', () => {
  it('says one for exactly 1 and many for anything else, with en-US grouping', () => {
    expect(pluralIntl(1, 'hero', 'heroes')).toBe('1 hero');
    expect(pluralIntl(0, 'hero', 'heroes')).toBe('0 heroes');
    expect(pluralIntl(1234, 'star', 'stars')).toBe('1,234 stars');
  });

  it('converts a value that is not a number first, as Intl does', () => {
    expect(pluralIntl(loose(null), 'star', 'stars')).toBe('0 stars');
    expect(pluralIntl(loose('1234'), 'star', 'stars')).toBe('1,234 stars');
    expect(pluralIntl(loose('1'), 'star', 'stars')).toBe('1 stars');
    expect(pluralIntl(loose(true), 'star', 'stars')).toBe('1 stars');
    expect(pluralIntl(loose(undefined), 'star', 'stars')).toBe('NaN stars');
  });

  it('has no default for many', () => {
    expect(pluralIntl(2, 'star', undefined as unknown as string)).toBe('2 undefined');
  });
});

describe('pluralRaw', () => {
  it('says one for exactly 1 and many for anything else, zero included', () => {
    expect(pluralRaw(1, 'plan', 'plans')).toBe('1 plan');
    expect(pluralRaw(0, 'plan', 'plans')).toBe('0 plans');
    expect(pluralRaw(6, 'plan', 'plans')).toBe('6 plans');
  });

  it('writes the count as it is, with no grouping, whatever its type', () => {
    expect(pluralRaw(1234, 'day', 'days')).toBe('1234 days');
    expect(pluralRaw(1.5, 'day', 'days')).toBe('1.5 days');
    expect(pluralRaw(loose(null), 'day', 'days')).toBe('null days');
    expect(pluralRaw(loose('1'), 'day', 'days')).toBe('1 days');
  });

  it('has no default for many', () => {
    expect(pluralRaw(2, 'run', undefined as unknown as string)).toBe('2 undefined');
  });
});

describe('pluralRawOrS', () => {
  it('writes the count as pluralRaw does', () => {
    expect(pluralRawOrS(1234, 'reply', 'replies')).toBe('1234 replies');
    expect(pluralRawOrS(loose(undefined), 'reply')).toBe('undefined replys');
  });

  it('adds an "s" when many is not given', () => {
    expect(pluralRawOrS(1, 'reply')).toBe('1 reply');
    expect(pluralRawOrS(2, 'run')).toBe('2 runs');
    expect(pluralRawOrS(0, 'run', undefined)).toBe('0 runs');
  });
});

describe('upperFirst', () => {
  it('capitalises the first character only', () => {
    expect(upperFirst('asked for changes')).toBe('Asked for changes');
    expect(upperFirst('Already')).toBe('Already');
    expect(upperFirst('a')).toBe('A');
    expect(upperFirst('élan')).toBe('Élan');
  });

  it('keeps an empty or whitespace-led text as it is', () => {
    expect(upperFirst('')).toBe('');
    expect(upperFirst(' lead')).toBe(' lead');
    expect(upperFirst('1 run')).toBe('1 run');
  });
});

describe('endSentence', () => {
  it('trims and adds one full stop', () => {
    expect(endSentence('  It ran  ')).toBe('It ran.');
    expect(endSentence('It ran\n')).toBe('It ran.');
  });

  it('keeps an end that is already one', () => {
    for (const text of ['Done.', 'Done!', 'Done?', 'Wait…']) expect(endSentence(text)).toBe(text);
    expect(endSentence(' Done. ')).toBe('Done.');
  });

  it('adds a full stop after a colon', () => {
    expect(endSentence('Next:')).toBe('Next:.');
  });

  it('turns an empty or blank text into a full stop', () => {
    expect(endSentence('')).toBe('.');
    expect(endSentence('   ')).toBe('.');
  });
});

describe('oneLine', () => {
  it('folds every run of whitespace into one space and trims', () => {
    expect(oneLine('  a\n\nb\t c  ')).toBe('a b c');
    expect(oneLine('plain')).toBe('plain');
  });

  it('keeps an empty or blank text empty', () => {
    expect(oneLine('')).toBe('');
    expect(oneLine(' \n ')).toBe('');
  });

  it('keeps Markdown characters', () => {
    expect(oneLine('[a](b) `c`')).toBe('[a](b) `c`');
  });

  it('throws on anything but a string', () => {
    for (const value of [null, undefined, 1, true])
      expect(() => oneLine(value as unknown as string)).toThrow(TypeError);
  });
});

describe('oneLineOrEmpty', () => {
  it('folds every run of whitespace into one space and trims', () => {
    expect(oneLineOrEmpty('  a\n\nb\t c  ')).toBe('a b c');
  });

  it('reads null, undefined, empty and blank as empty', () => {
    expect(oneLineOrEmpty(null)).toBe('');
    expect(oneLineOrEmpty(undefined)).toBe('');
    expect(oneLineOrEmpty('')).toBe('');
    expect(oneLineOrEmpty(' \n ')).toBe('');
  });

  it('throws on any other value that is not a string', () => {
    for (const value of [0, 1, false]) expect(() => oneLineOrEmpty(value as unknown as string)).toThrow(TypeError);
  });
});

describe('lineSentence', () => {
  it('puts the text on one line and adds a full stop', () => {
    expect(lineSentence('  It\nworks ')).toBe('It works.');
  });

  it('keeps an end in ".", "!", "?" or ":"', () => {
    for (const text of ['Done.', 'Done!', 'Done?', 'Steps:']) expect(lineSentence(text)).toBe(text);
  });

  it('adds a full stop after an ellipsis', () => {
    expect(lineSentence('Wait…')).toBe('Wait….');
  });

  it('keeps an empty line empty', () => {
    expect(lineSentence('')).toBe('');
    expect(lineSentence('  ')).toBe('');
    expect(lineSentence(null)).toBe('');
    expect(lineSentence(undefined)).toBe('');
  });
});

describe('linkSafeLine', () => {
  it('puts the text on one line, trimmed', () => {
    expect(linkSafeLine('  a\n b  ')).toBe('a b');
  });

  it('drops the characters that end or escape a link, start an autolink or open code', () => {
    expect(linkSafeLine('[x](y) <z> `c` a\\b')).toBe('x(y) z c ab');
  });

  it('keeps an empty or blank text empty', () => {
    expect(linkSafeLine('')).toBe('');
    expect(linkSafeLine(' [ ] ')).toBe('');
  });
});

describe('escapeRegExp', () => {
  it('escapes every character with a meaning in a regular expression', () => {
    const special = ['.', '*', '+', '?', '^', '$', '{', '}', '(', ')', '|', '[', ']', '\\'];
    expect(escapeRegExp(special.join(''))).toBe(special.map((char) => `\\${char}`).join(''));
  });

  it('matches the text literally', () => {
    for (const text of ['a.b', 'c++', '(x)', '[y]', '1+1=2?', '']) {
      expect(new RegExp(`^${escapeRegExp(text)}$`).test(text)).toBe(true);
    }
    expect(new RegExp(escapeRegExp('a.b')).test('axb')).toBe(false);
  });

  it('keeps plain text as it is', () => {
    expect(escapeRegExp('plain text-_/')).toBe('plain text-_/');
  });
});

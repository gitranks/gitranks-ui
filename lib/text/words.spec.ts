import { describe, expect, it } from 'vitest';

import {
  endSentence,
  escapeRegExp,
  lineSentence,
  linkSafeLine,
  oneLine,
  pluralGrouped,
  pluralUngrouped,
  upperFirst,
} from './words';

describe('pluralGrouped', () => {
  it('says one for exactly 1 and many for anything else, zero included', () => {
    expect(pluralGrouped(1, 'star', 'stars')).toBe('1 star');
    expect(pluralGrouped(0, 'star', 'stars')).toBe('0 stars');
    expect(pluralGrouped(2, 'hero', 'heroes')).toBe('2 heroes');
    expect(pluralGrouped(-1, 'day', 'days')).toBe('-1 days');
    expect(pluralGrouped(1.5, 'hour', 'hours')).toBe('1.5 hours');
  });

  it('groups the digits the en-US way', () => {
    expect(pluralGrouped(1234, 'star', 'stars')).toBe('1,234 stars');
    expect(pluralGrouped(1234567, 'repo', 'repos')).toBe('1,234,567 repos');
    expect(pluralGrouped(999, 'repo', 'repos')).toBe('999 repos');
  });

  it('adds an "s" when the many form is not given', () => {
    expect(pluralGrouped(1, 'comment')).toBe('1 comment');
    expect(pluralGrouped(3, 'comment')).toBe('3 comments');
    expect(pluralGrouped(1000, 'comment')).toBe('1,000 comments');
  });

  it('writes the count as en-US Intl does', () => {
    const intl = new Intl.NumberFormat('en-US');
    for (const count of [0, -0, 1, 1.5, 12345.678, -98765, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(pluralGrouped(count, 'a', 'b')).toBe(`${intl.format(count)} ${count === 1 ? 'a' : 'b'}`);
    }
  });
});

describe('pluralUngrouped', () => {
  it('says one for exactly 1 and many for anything else, zero included', () => {
    expect(pluralUngrouped(1, 'plan', 'plans')).toBe('1 plan');
    expect(pluralUngrouped(0, 'plan', 'plans')).toBe('0 plans');
    expect(pluralUngrouped(6, 'plan', 'plans')).toBe('6 plans');
  });

  it('writes the count as it is, with no grouping', () => {
    expect(pluralUngrouped(1234, 'day', 'days')).toBe('1234 days');
    expect(pluralUngrouped(1.5, 'day', 'days')).toBe('1.5 days');
  });

  it('adds an "s" when the many form is not given', () => {
    expect(pluralUngrouped(1, 'reply')).toBe('1 reply');
    expect(pluralUngrouped(2, 'run')).toBe('2 runs');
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

  it('reads null, undefined, empty and blank as empty', () => {
    expect(oneLine(null)).toBe('');
    expect(oneLine(undefined)).toBe('');
    expect(oneLine('')).toBe('');
    expect(oneLine(' \n ')).toBe('');
  });

  it('keeps Markdown characters', () => {
    expect(oneLine('[a](b) `c`')).toBe('[a](b) `c`');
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

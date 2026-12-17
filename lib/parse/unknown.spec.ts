import { describe, expect, it } from 'vitest';

import { countOrZero, nonBlankText, positiveIntOrNull, recordOrEmpty, recordOrNull, stringOrNull } from './unknown';

const NOT_RECORDS: unknown[] = [null, undefined, 0, 1, '', 'text', true, false, [], [1], Number.NaN];

describe('recordOrNull', () => {
  it('keeps a plain object, the same one', () => {
    const value = { a: 1 };
    expect(recordOrNull(value)).toBe(value);
    expect(recordOrNull({})).toEqual({});
  });

  it('is null for anything else, arrays included', () => {
    for (const value of NOT_RECORDS) expect(recordOrNull(value)).toBeNull();
  });
});

describe('recordOrEmpty', () => {
  it('keeps a plain object, the same one', () => {
    const value = { a: 1 };
    expect(recordOrEmpty(value)).toBe(value);
  });

  it('is an empty object for anything else, arrays included', () => {
    for (const value of NOT_RECORDS) expect(recordOrEmpty(value)).toEqual({});
  });
});

describe('nonBlankText', () => {
  it('keeps a string with more than whitespace, untrimmed', () => {
    expect(nonBlankText('a')).toBe('a');
    expect(nonBlankText('  a  ')).toBe('  a  ');
    expect(nonBlankText('0')).toBe('0');
  });

  it('is null for an empty or blank string', () => {
    expect(nonBlankText('')).toBeNull();
    expect(nonBlankText('  \n\t')).toBeNull();
  });

  it('is null for anything not a string', () => {
    for (const value of [null, undefined, 0, 1, true, {}, ['a']]) expect(nonBlankText(value)).toBeNull();
  });
});

describe('stringOrNull', () => {
  it('keeps any string, empty and blank included', () => {
    expect(stringOrNull('a')).toBe('a');
    expect(stringOrNull('')).toBe('');
    expect(stringOrNull('  ')).toBe('  ');
  });

  it('is null for anything not a string', () => {
    for (const value of [null, undefined, 0, 1, true, {}, ['a']]) expect(stringOrNull(value)).toBeNull();
  });
});

describe('positiveIntOrNull', () => {
  it('keeps an integer above zero', () => {
    expect(positiveIntOrNull(1)).toBe(1);
    expect(positiveIntOrNull(42)).toBe(42);
  });

  it('is null for zero, a negative, a fraction or a non-finite number', () => {
    for (const value of [0, -0, -1, 1.5, 0.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(positiveIntOrNull(value)).toBeNull();
    }
  });

  it('is null for anything not a number', () => {
    for (const value of [null, undefined, '1', true, {}, [1]]) expect(positiveIntOrNull(value)).toBeNull();
  });
});

describe('countOrZero', () => {
  it('rounds a finite number down', () => {
    expect(countOrZero(3)).toBe(3);
    expect(countOrZero(3.9)).toBe(3);
    expect(countOrZero(1)).toBe(1);
  });

  it('is at least zero', () => {
    expect(countOrZero(0)).toBe(0);
    expect(countOrZero(-0)).toBe(0);
    expect(Object.is(countOrZero(-0), 0)).toBe(true);
    expect(countOrZero(-2)).toBe(0);
    expect(countOrZero(0.5)).toBe(0);
  });

  it('is zero for a non-finite number or anything not a number', () => {
    for (const value of [Number.NaN, Number.POSITIVE_INFINITY, null, undefined, '3', {}, [3]]) {
      expect(countOrZero(value)).toBe(0);
    }
  });
});

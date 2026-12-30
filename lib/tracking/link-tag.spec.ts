import { describe, expect, it } from 'vitest';

import { isLinkTag, pathTagOf, taggedLinkOf } from './link-tag';

describe('isLinkTag', () => {
  it.each(['aB3_x-9Z', '7k2x'])('takes %s', (tag) => expect(isLinkTag(tag)).toBe(true));
  it.each(['7k2x9', 'aB3_x-9', 'aB3_x-9Z1', '7K2x', 'nope!nop', '', null, 7])('refuses %j', (tag) =>
    expect(isLinkTag(tag)).toBe(false),
  );
});

describe('pathTagOf', () => {
  const PAGE = '/findings/react-rising';
  it('reads the 4 characters after the page and one dash', () => expect(pathTagOf(`${PAGE}-7k2x`, PAGE)).toBe('7k2x'));
  it.each([
    [PAGE, PAGE],
    [`${PAGE}-7k2x9`, PAGE],
    [`${PAGE}-7K2X`, PAGE],
    ['/findings/other-7k2x', PAGE],
    [`${PAGE}-7k2x`, null],
    [`${PAGE}-7k2x`, ''],
  ])('%s on the page %s has none', (pathname, page) => expect(pathTagOf(pathname, page)).toBeNull());
});

describe('taggedLinkOf', () => {
  it.each([
    ['https://roleford.com', 'https://roleford.com/?t=aB3_x-9Z'],
    ['https://www.roleford.com/jobs?a=1#top', 'https://www.roleford.com/jobs?a=1&t=aB3_x-9Z#top'],
    ['https://roleford.com/?t=7k2x', 'https://roleford.com/?t=aB3_x-9Z'],
  ])('%s becomes %s', (href, tagged) => expect(taggedLinkOf(href, 'aB3_x-9Z')).toBe(tagged));
  it.each([
    'https://gitranks.com/',
    'https://notroleford.com/',
    'https://roleford.com.evil.example/',
    'mailto:a@b.c',
    '/x',
  ])('%s is left alone', (href) => expect(taggedLinkOf(href, 'aB3_x-9Z')).toBeNull());
});

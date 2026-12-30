import { describe, expect, it } from 'vitest';

import { type PageFacts, pageVisitOf } from './visit-report';

const TAG = 'aB3_x-9Z';
const visit = (href: string, facts: Partial<PageFacts> = {}) =>
  pageVisitOf({
    href: `https://gitranks.com${href}`,
    referrer: '',
    firstPage: true,
    reported: [],
    webdriver: false,
    ...facts,
  });

describe('the tag', () => {
  it('reports and leaves the address, the rest of it kept', () => {
    expect(visit(`/profile/octocat?t=${TAG}&tab=stars#top`)).toEqual({
      report: { t: TAG, path: '/profile/octocat' },
      cleanAddress: '/profile/octocat?tab=stars#top',
    });
  });

  it('reports on a later page of the tab too, alone', () => {
    const later = { firstPage: false, referrer: 'https://t.co/x' };
    expect(visit(`/?t=${TAG}&utm_source=x`, later).report).toEqual({ t: TAG, path: '/' });
  });

  it('reports once, and still leaves the address', () => {
    expect(visit(`/?t=${TAG}`, { reported: [TAG], firstPage: false })).toEqual({ report: null, cleanAddress: '/' });
  });

  it('of the wrong shape is no tag, and leaves the address', () => {
    expect(visit('/?t=nope!')).toEqual({ report: null, cleanAddress: '/' });
  });

  it('at the end of a path is read against the page the address shows', () => {
    const pagePath = '/findings/react-rising';
    expect(visit(`${pagePath}-7k2x?a=1`, { pagePath })).toEqual({
      report: { t: '7k2x', path: pagePath },
      cleanAddress: `${pagePath}?a=1`,
    });
    expect(visit(pagePath, { pagePath })).toEqual({ report: null, cleanAddress: null });
    expect(visit(`${pagePath}-7k2x`)).toEqual({ report: null, cleanAddress: null });
  });
});

describe('where the visit came from', () => {
  it.each([
    ['https://news.ycombinator.com/item?id=1', 'news.ycombinator.com'],
    ['https://t.co/x', 't.co'],
    ['android-app://com.linkedin.android/', 'com.linkedin.android'],
    ['android-app://org.telegram.messenger', 'org.telegram.messenger'],
  ])('%s is named by its host', (referrer, referrerHost) => {
    expect(visit('/', { referrer }).report).toEqual({ referrerHost, path: '/' });
  });

  it.each(['', 'https://gitranks.com/orgs', 'https://www.gitranks.com/', 'about:blank', 'nonsense'])(
    'nothing is reported for %j',
    (referrer) => expect(visit('/', { referrer })).toEqual({ report: null, cleanAddress: null }),
  );

  it('and the campaign are read on the first page alone', () => {
    const referrer = 'https://chatgpt.com/';
    const href = '/repo/a/b?utm_source=chatgpt.com';
    expect(visit(href, { referrer })).toEqual({
      report: { referrerHost: 'chatgpt.com', source: 'chatgpt.com', path: '/repo/a/b' },
      cleanAddress: null,
    });
    expect(visit(href, { referrer, firstPage: false }).report).toBeNull();
  });
});

describe("a badge's mark", () => {
  it.each(['/profile/octocat', '/profile/octocat/country', '/org/nebula', '/repo/a/b', '/package/npm/@a/b'])(
    'is read and removed on %s, with no referrer too',
    (path) => expect(visit(`${path}?b=1`)).toEqual({ report: { badge: true, path }, cleanAddress: path }),
  );

  it('is not ours on any other page', () => {
    for (const path of ['/', '/country/poland/1', '/contribute/maintainers', '/profile']) {
      expect(visit(`${path}?b=1`)).toEqual({ report: null, cleanAddress: null });
    }
  });

  it('is removed on a later page, and reports nothing', () => {
    expect(visit('/profile/octocat?b=1', { firstPage: false })).toEqual({
      report: null,
      cleanAddress: '/profile/octocat',
    });
  });
});

describe('our own browser, and a driven one', () => {
  it('?own= reports on any page and leaves the address', () => {
    expect(visit('/orgs?own=k1', { firstPage: false })).toEqual({
      report: { own: 'k1', path: '/orgs' },
      cleanAddress: '/orgs',
    });
  });

  it('webdriver goes with a report and is none by itself', () => {
    expect(visit(`/?t=${TAG}`, { webdriver: true }).report).toEqual({ t: TAG, path: '/', webdriver: true });
    expect(visit('/', { webdriver: true }).report).toBeNull();
  });
});

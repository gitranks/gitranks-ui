import { describe, expect, it } from 'vitest';

import {
  findingAddressOf,
  findingsAddressOf,
  findingsDraftKeyOf,
  findingsGonePath,
  findingsTag,
  findingsTextAddressOf,
  isFindingsPath,
  isFindingsTag,
  isFindingsTextPath,
  reportAddressOf,
} from './paths';

const SLUG = 'total-change-germany-f-2026-11-k3f7q2ma';

describe("the last part of a page's address", () => {
  it.each([
    [SLUG, SLUG, null],
    [`${SLUG}-7k2x`, SLUG, '7k2x'],
    // Four characters before the slug's own last eight are no ending.
    ['repo-anniversary-2026-k3f7q2ma', 'repo-anniversary-2026-k3f7q2ma', null],
    // It reads as another slug and an ending, but its last part has a slug's eight characters.
    [`${SLUG}-7k2xabcd`, `${SLUG}-7k2xabcd`, null],
  ])('%s is the slug %s with the ending %s', (part, key, ending) => {
    const address = { kind: 'finding', key, path: `/findings/${key}`, ending };
    expect(findingsAddressOf(`/findings/${part}`)).toEqual(address);
    expect(findingAddressOf(part)).toEqual(address);
  });

  it.each([
    `${SLUG}-7k2x-9zzz`,
    'total-change-germany-f-2026-11',
    `${SLUG}-7K2X`,
    `${SLUG}/`,
    `${SLUG}/x`,
    `${SLUG}.md`,
    `${'a'.repeat(200)}-k3f7q2ma`,
    'k3f7q2ma',
    '',
    '_',
    'monthly',
    'draft',
    'files',
    'feed.xml',
    'gone',
    'wait',
    'self',
  ])('%s names no page', (part) => {
    expect(findingsAddressOf(`/findings/${part}`)).toBeNull();
  });

  it.each([
    ['2026-11', null],
    ['2026-11-7k2x', '7k2x'],
  ])("%s is a month's report with the ending %s", (part, ending) => {
    const address = { kind: 'report', key: '2026-11', path: '/findings/monthly/2026-11', ending };
    expect(findingsAddressOf(`/findings/monthly/${part}`)).toEqual(address);
    expect(reportAddressOf(part)).toEqual(address);
  });

  it.each(['2026-13', '2026-1', '2026', '2026-11-7k2x-7k2x', '2026-11-', SLUG])('%s names no month', (part) =>
    expect(findingsAddressOf(`/findings/monthly/${part}`)).toBeNull(),
  );
});

describe('the other addresses', () => {
  it('are the findings’ under their one spelling', () => {
    for (const path of ['/findings', '/findings.md', '/findings/', '/findings/x'])
      expect(isFindingsPath(path), path).toBe(true);
    for (const path of ['/findingsx', '/Findings', '/findings.mdx', '//findings', '/']) {
      expect(isFindingsPath(path), path).toBe(false);
    }
  });

  it('name a draft by a key of 32 hexadecimal characters alone', () => {
    const key = '0a'.repeat(16);
    expect(findingsDraftKeyOf(`/findings/draft/${key}`)).toBe(key);
    for (const other of [`${key}/`, key.slice(1), key.toUpperCase(), '']) {
      expect(findingsDraftKeyOf(`/findings/draft/${other}`), other).toBeNull();
    }
  });

  it("name a text copy by its page's own address, and no copy at an ending", () => {
    expect(findingsTextAddressOf(`/findings/${SLUG}.md`)?.path).toBe(`/findings/${SLUG}`);
    expect(findingsTextAddressOf('/findings/monthly/2026-11.md')?.path).toBe('/findings/monthly/2026-11');
    for (const path of [`/findings/${SLUG}-7k2x.md`, `/findings/${SLUG}`, '/findings.md', '/findings/draft/x.md']) {
      expect(findingsTextAddressOf(path), path).toBeNull();
    }
    for (const path of ['/findings.md', '/findings/feed.xml', `/findings/${SLUG}.md`]) {
      expect(isFindingsTextPath(path), path).toBe(true);
    }
    for (const path of ['/findings', `/findings/${SLUG}`, '/x.md']) expect(isFindingsTextPath(path), path).toBe(false);
  });

  it('name the day a page was withdrawn, when it is known, and the page', () => {
    expect(findingsGonePath(SLUG, '2026-12-14T09:20:11.000Z')).toBe(`/findings/gone/2026-12-14/${SLUG}`);
    for (const at of [null, '', 'x/../y']) expect(findingsGonePath(SLUG, at)).toBe(`/findings/gone/undated/${SLUG}`);
  });
});

describe('the cache tags', () => {
  it("are the lists', one page's by its slug and a report's by its month", () => {
    for (const tag of ['findings', findingsTag(SLUG), findingsTag('2026-11')]) expect(isFindingsTag(tag)).toBe(true);
    for (const tag of ['findings:', 'findings:x', `findings:${SLUG}-7k2x`, `finding:${SLUG}`, `findings${SLUG}`]) {
      expect(isFindingsTag(tag), tag).toBe(false);
    }
  });
});

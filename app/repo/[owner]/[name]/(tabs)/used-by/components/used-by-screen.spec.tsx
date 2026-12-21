import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { UsedByScreen } from './used-by-screen';
import {
  dependentRows,
  firstPage,
  fivePackages,
  noDependents,
  onePackage,
  threePackages,
} from '@/components/dependents/dependents.fixtures';
import type { FollowSlotProps } from '@/components/package-follow/follow-slot';

const { followSlot } = vi.hoisted(() => ({ followSlot: vi.fn((_props: unknown) => null) }));
vi.mock('@/components/package-follow/follow-slot', () => ({
  FollowSlot: (props: FollowSlotProps) => {
    followSlot(props);
    return <div data-follow={props.placement} data-label={props.label} />;
  },
}));
vi.mock('next/navigation', () => ({
  usePathname: () => '/repo/nebula/ui/used-by',
  useRouter: () => ({ push: vi.fn() }),
}));

const text = (html: string) =>
  html
    .replace(/<svg[\s\S]*?<\/svg>/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replaceAll('&#x27;', "'")
    .replace(/\s+/g, ' ')
    .trim();
const headers = (html: string) => [...html.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map(([, inner]) => text(inner));

const screen = (props: Partial<Parameters<typeof UsedByScreen>[0]> = {}) =>
  renderToStaticMarkup(
    <UsedByScreen
      nameWithOwner="nebula/ui"
      packages={threePackages}
      firstPage={firstPage}
      now={new Date('2026-12-05T00:00:00Z')}
      {...props}
    />,
  );

describe('UsedByScreen', () => {
  it('draws two or three packages as cards, chips to filter by, the table with Uses, Questions and Follow', () => {
    const html = screen();

    expect(html.match(/<a class="flex w-full flex-col[^"]*" href="\/package\/npm\/@nebula\/[a-z]+"/g)).toHaveLength(3);
    expect(text(html)).toContain('All packages @nebula/ui @nebula/icons @nebula/tokens');
    expect(html).toContain('aria-pressed="true"');
    expect(headers(html)).toEqual(['#', 'Most-starred dependents', 'Uses', 'Stars']);
    expect(text(html)).toContain('1–12 of 231');
    expect(text(html)).toContain('Hide archived');
    expect(text(html)).toContain('quill-app/editor Archived');
    expect(html).toMatch(/<h2[^>]*>Questions<\/h2>[\s\S]*<dt[^>]*>Who uses nebula\/ui\?<\/dt>/);
    expect(html).toContain('"@type":"FAQPage"');
    expect(html.indexOf('Questions')).toBeLessThan(html.indexOf('data-follow="used-by"'));
    expect(html).toContain('data-label="@nebula/ui"');
  });

  it('draws one package as one wide card, the table without a filter or Uses', () => {
    const html = screen({ packages: onePackage, firstPage: { ...firstPage, total: 214 } });

    expect(text(html)).toContain(
      '@nebula/ui The npm package this repository publishes 214 repos with 100+ stars use it',
    );
    expect(text(html)).not.toContain('All packages');
    expect(headers(html)).toEqual(['#', 'Most-starred dependents', 'Stars']);
    expect(text(html)).toContain('Hide archived');
    expect(text(html)).not.toContain('Which nebula/ui package is used most?');
  });

  it('draws four or more as a table of packages, a menu to filter by, and Follow for all of them', () => {
    const html = screen({ packages: fivePackages, firstPage: { ...firstPage, total: 252 } });

    expect(text(html)).toContain('5 packages Sorted by repos with 100+ stars');
    expect(text(html)).toContain('@nebula/cli none yet 2,118');
    expect(html).toContain('aria-haspopup="menu"');
    expect(text(html)).toContain('All 5 packages');
    expect(html).toContain('data-label="nebula/ui packages"');
  });

  it('counts the packages past the top ones the API lists', () => {
    const html = screen({ packages: { ...fivePackages, total: 57 }, firstPage });
    expect(text(html)).toContain('and 52 more');
  });

  it('leaves Hide archived out of a list without an archived row', () => {
    const html = screen({
      firstPage: { ...firstPage, archived: 0, items: dependentRows.filter((row) => !row.archived) },
    });
    expect(text(html)).not.toContain('Hide archived');
  });

  it('draws the empty state without a dependent: the read and the next one, Follow and the package page', () => {
    const html = screen({ packages: noDependents, firstPage: null });

    expect(text(html)).toContain('No repository with 100+ stars uses @nebula/ui directly yet');
    expect(text(html)).toContain('Next read starts December 17');
    expect(html).toContain('data-follow="used-by-empty"');
    expect(text(html)).toContain('Package page');
    expect(html).not.toContain('<table');
    expect(text(html)).not.toContain('Questions');
  });

  it('draws one state while package data cannot be read', () => {
    for (const html of [screen({ packages: 'unavailable', firstPage: null }), screen({ firstPage: 'unavailable' })]) {
      expect(text(html)).toBe(
        "Used by Repositories with 100+ stars that depend directly on a package this repository publishes. Forks, lockfiles and example folders don't count. Read monthly; downloads from npm by calendar month. Package data is not available right now. Try again in a few minutes.",
      );
    }
  });
});

describe('Show more', () => {
  it('marks the list busy while it reads and says its count politely', () => {
    const html = screen();
    expect(html).toContain('aria-busy="false"');
    expect(html).toMatch(/<span class="font-mono tabular-nums" aria-live="polite">1–12 of 231<\/span>/);
    // 12 rows of 231: a short first page, so no more to read.
    expect(text(html)).not.toContain('Show more');
  });
});

import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { pypiMonths, spelledPackage } from '@/app/package/[registry]/[...name]/__fixtures__/package';
import { PackageDownloadsCard } from '@/app/package/[registry]/[...name]/components/package-downloads-card';
import { PackageScreen } from '@/app/package/[registry]/[...name]/components/package-screen';
import { buildPackageSEO } from '@/app/package/[registry]/[...name]/seo';
import {
  downloadsHistoryOf,
  monthPeriodOf,
  yearOfDownloads,
} from '@/app/package/[registry]/[...name]/utils/package-downloads';
import { buildPackageSummary } from '@/app/package/[registry]/[...name]/utils/package-summary';
import { UsedByCard } from '@/app/repo/[owner]/[name]/(tabs)/overview/components/used-by-card';
import { PackageCard } from '@/app/repo/[owner]/[name]/(tabs)/used-by/components/package-card';
import { PackagesTable } from '@/app/repo/[owner]/[name]/(tabs)/used-by/components/packages-table';
import { UsedByScreen } from '@/app/repo/[owner]/[name]/(tabs)/used-by/components/used-by-screen';
import { buildUsedBySEO } from '@/app/repo/[owner]/[name]/tab-seo';
import {
  buildUsedByQuestions,
  buildUsedBySummary,
  usedByCardLine,
} from '@/app/repo/[owner]/[name]/utils/used-by-summary';
import { firstPage, fivePackages, onePackage } from '@/components/dependents/dependents.fixtures';
import { packageMarkdownOf } from '@/lib/packages/package-markdown';
import type { PackagePageFieldsFragment, RepoPackageFieldsFragment } from '@/types/generated/graphql';

// What a PyPI project's pages say about its downloads: by calendar month, as every registry's, each figure with its
// month and the block's note line with the next update.

vi.hoisted(() => {
  process.env.NEXT_PUBLIC_URI = 'https://gitranks.com';
});
vi.mock('@/components/header/header', () => ({ Header: () => null }));
vi.mock('@/components/ranking-table/clickable-row', () => ({
  ClickableRow: ({ children }: { children: React.ReactNode }) => <tr>{children}</tr>,
}));
vi.mock('next/navigation', () => ({ usePathname: () => '/x', useRouter: () => ({ push: vi.fn() }) }));
vi.mock('@/components/package-follow/follow-slot', () => ({ FollowSlot: () => null }));
vi.mock('@/app/package/[registry]/[...name]/components/package-updates-button', () => ({
  PackageUpdatesButton: () => null,
}));
vi.mock('@/app/package/[registry]/[...name]/components/package-badge-section', () => ({
  PackageBadgeSection: () => null,
}));
vi.mock('@/app/package/[registry]/[...name]/components/downloads-chart', () => ({
  default: (props: { label: string; points: unknown[] }) => (
    <div data-chart={props.label} data-points={props.points.length} />
  ),
}));

const text = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replaceAll('&#x27;', "'")
    .replace(/\s+/g, ' ')
    .trim();
const summaryText = (parts: readonly (string | { text: string })[]) =>
  parts.map((part) => (typeof part === 'string' ? part : part.text)).join('');

const pypi = spelledPackage;
const downloads = pypi.downloads!;
/** A day before the fixtures' next update. */
const NOW = new Date('2026-12-05T00:00:00Z');

describe("a PyPI project's downloads, by calendar month", () => {
  it('reads November against October, from the month the API names', () => {
    expect(monthPeriodOf(downloads)).toEqual({
      total: 4_500_000,
      label: 'in November 2026',
      changes: [{ change: 2, against: 'vs October' }],
      series: pypiMonths,
    });
    // Before its first month is read: nothing.
    expect(monthPeriodOf({ ...downloads, month: null })).toBeNull();
  });

  it('totals its months since the first one read, and the 12 to its month once it has them', () => {
    expect(downloadsHistoryOf(downloads)).toMatchObject({
      points: pypiMonths,
      total: 33_200_000,
      totalLabel: 'since April 2026',
      range: 'Apr 2026 – Nov 2026',
    });
    expect(downloadsHistoryOf({ ...downloads, months: pypiMonths.slice(-1) })).toMatchObject({
      totalLabel: 'in November 2026',
      range: 'Nov 2026',
    });
    expect(yearOfDownloads(downloads)).toBeNull();
    const year = Array.from({ length: 14 }, (_, i) => ({
      start: new Date(Date.UTC(2025, 9 + i, 1)).toISOString(),
      downloads: 10,
    }));
    expect(yearOfDownloads({ ...downloads, months: year })).toBe(120);
    expect(downloadsHistoryOf({ ...downloads, months: year })).toMatchObject({
      total: 120,
      totalLabel: 'in the 12 months to November 2026',
    });
  });

  it('draws the Downloads card with its month, no weekly link and the next update', () => {
    const card = text(
      renderToStaticMarkup(
        <PackageDownloadsCard registry="pypi" name="zope-interface" downloads={downloads} repo={pypi.repo} now={NOW} />,
      ),
    );
    expect(card).toBe('Downloads 4,500,000 in November 2026 ↑2% vs October Next update January 3, 2027');
    const late = text(
      renderToStaticMarkup(
        <PackageDownloadsCard
          registry="pypi"
          name="zope-interface"
          downloads={downloads}
          repo={pypi.repo}
          now={new Date('2027-01-04T00:00:00Z')}
        />,
      ),
    );
    expect(late).toContain('Next update in progress');
  });

  it('says its months on the page: the history, the summary and the empty state', () => {
    const html = renderToStaticMarkup(<PackageScreen now={NOW} registry="pypi" name="zope-interface" pkg={pypi} />);
    const page = text(html);

    expect(page).toContain('Downloads by month 33.2 million since April 2026');
    expect(html).toContain(
      'data-chart="Downloads from PyPI by calendar month, Apr 2026 – Nov 2026: 33.2 million since April 2026"',
    );
    expect(html).toContain('data-points="8"');
    expect(page).toContain('Downloads from PyPI by calendar month, Apr 2026 – Nov 2026 · Next update January 3, 2027');
    expect(page).toContain(
      'Downloads from PyPI in November 2026 · Next update January 3, 2027 · Dependents read November 16, 2026 · Next read starts December 17',
    );
    expect(page).not.toMatch(/week/i);

    expect(summaryText(buildPackageSummary('pypi', pypi))).toMatch(
      /^zope\.interface is a PyPI package downloaded 4,500,000 times in November 2026\. 16 repositories/,
    );

    const unused = {
      ...pypi,
      dependentsCount: 0,
      dependents: { total: 0, archived: 0, items: [] },
    } as PackagePageFieldsFragment;
    const none = text(
      renderToStaticMarkup(<PackageScreen now={NOW} registry="pypi" name="zope-interface" pkg={unused} />),
    );
    expect(none).toContain('No repository with 100+ stars uses zope.interface directly yet');
    expect(none).toContain('Read November 16, 2026 · Next read starts December 17');
    expect(none).toContain('zope.interface is a PyPI package downloaded 4,500,000 times in November 2026.');
    expect(none).not.toMatch(/week/i);
  });

  it('says the month in the description, the structured data and the facts in markdown', () => {
    const { metadata, jsonLd } = buildPackageSEO(pypi, 'zope-interface', [], 'pypi');
    expect(metadata.description).toContain('4,500,000 downloads in November 2026.');
    expect(metadata.description).toContain('PyPI rank #1,234 by downloads');
    expect(JSON.stringify(jsonLd)).toContain('"userInteractionCount":4500000');

    const markdown = packageMarkdownOf(pypi, 'pypi');
    expect(markdown).toContain(
      '- Downloads: 4,500,000 in November 2026, 4,400,000 in October 2026 (PyPI downloads are counted by calendar month).',
    );
    expect(markdown).toContain('- #1,234 by downloads in the last whole month');
    expect(markdown).not.toContain('7 days');
  });
});

describe("a repository's PyPI packages on its Used by tab", () => {
  const zope: RepoPackageFieldsFragment = {
    registry: 'PYPI',
    name: 'zope-interface',
    dependents: 40,
    downloadsMonth: { month: '2026-11', count: 1_200_000 },
  };
  const repo = { nameWithOwner: 'zopefoundation/zope.interface' } as Parameters<typeof buildUsedBySEO>[0];
  const onlyPypi = { ...onePackage, items: [zope], downloadsMonth: { month: '2026-11', count: 1_200_000 } };
  const mixed = {
    ...fivePackages,
    items: [zope, ...fivePackages.items.slice(1)],
    downloadsMonth: { month: '2026-11', count: 1_383_668 },
  };

  it('says the month and PyPI for a repository whose packages are all there', () => {
    expect(usedByCardLine(onlyPypi)).toEqual({
      dependents: '214',
      what: 'repositories with 100+ stars depend on its PyPI package zope-interface, ',
      downloads: '1.2M',
      downloadsPer: 'downloads in November 2026 on PyPI',
    });
    expect(summaryText(buildUsedBySummary('zopefoundation/zope.interface', onlyPypi, [], NOW))).toContain(
      ' It was downloaded 1,200,000 times in November 2026 on PyPI. Dependents read on November 16, 2026. Next update January 3, 2027.',
    );
    expect(buildUsedBySEO(repo, onlyPypi, []).metadata.description).toContain(
      '1,200,000 downloads in November 2026 on PyPI.',
    );
    expect(buildUsedByQuestions('zopefoundation/zope.interface', onlyPypi, []).at(-1)?.answer).toMatch(
      /^From each repository's own requirements\.txt or pyproject\.toml files/,
    );

    const page = text(
      renderToStaticMarkup(
        <UsedByScreen
          nameWithOwner="zopefoundation/zope.interface"
          packages={onlyPypi}
          firstPage={firstPage}
          now={NOW}
        />,
      ),
    );
    expect(page).toContain('Read monthly; downloads from PyPI by calendar month.');
    expect(page).toContain('1,200,000 downloads in November 2026');
    expect(page).not.toMatch(/week/);

    const card = text(
      renderToStaticMarkup(<UsedByCard nameWithOwner="zopefoundation/zope.interface" packages={onlyPypi} rows={[]} />),
    );
    expect(card).toContain(
      '214 repositories with 100+ stars depend on its PyPI package zope-interface, 1.2M downloads in November 2026 on PyPI.',
    );
  });

  it('says nothing of downloads before its first month is read', () => {
    const unread = { ...onlyPypi, items: [{ ...zope, downloadsMonth: null }], downloadsMonth: null };
    expect(usedByCardLine(unread)).toEqual({
      dependents: '214',
      what: 'repositories with 100+ stars depend on its PyPI package zope-interface.',
      downloads: null,
      downloadsPer: null,
    });
    expect(summaryText(buildUsedBySummary('a/b', unread, [], NOW))).not.toContain('downloaded');
    expect(summaryText(buildUsedBySummary('a/b', unread, [], NOW))).not.toContain('Next update');
    expect(text(renderToStaticMarkup(<PackageCard pkg={unread.items[0]} wide />))).not.toContain('downloads');
  });

  it("adds npm's and PyPI's November into one figure, by the month", () => {
    expect(usedByCardLine(mixed)).toMatchObject({ downloads: '1.38M', downloadsPer: 'downloads in November 2026' });
    expect(summaryText(buildUsedBySummary('nebula/ui', mixed, [], NOW))).toContain(
      ' Together they were downloaded 1,383,668 times in November 2026.',
    );
    expect(buildUsedBySEO(repo, mixed, []).metadata.description).toContain('1,383,668 downloads in November 2026.');
    expect(buildUsedByQuestions('nebula/ui', mixed, [])[1].answer).toBe(
      'zope-interface: 40 repositories with 100+ stars and 1,200,000 downloads in November 2026.',
    );
    const card = text(renderToStaticMarkup(<UsedByCard nameWithOwner="nebula/ui" packages={mixed} rows={[]} />));
    expect(card).toContain('depend on its 5 packages, 1.38M downloads in November 2026.');

    // The column names the month; a row on an older month says its own, a row with no count yet has a dash.
    const table = text(
      renderToStaticMarkup(
        <PackagesTable
          packages={{
            ...mixed,
            items: [
              ...mixed.items,
              { ...zope, name: 'zope-event', downloadsMonth: null },
              { ...zope, name: 'zope-late', downloadsMonth: { month: '2026-10', count: 9 } },
            ],
          }}
        />,
      ),
    );
    expect(table).toContain('Used by (100+★ repos) Downloads in Nov 2026 zope-interface PyPI 40 1,200,000');
    expect(table).toContain('@nebula/icons npm 61 96,140');
    expect(table).toContain('zope-event PyPI 40 —');
    expect(table).toContain('zope-late PyPI 40 9 in Oct 2026');

    const intro = text(
      renderToStaticMarkup(<UsedByScreen nameWithOwner="nebula/ui" packages={mixed} firstPage={firstPage} now={NOW} />),
    );
    expect(intro).toContain('Read monthly; downloads from npm and PyPI by calendar month.');
  });

  it('heads the column with the month when every row has it', () => {
    const table = text(
      renderToStaticMarkup(<PackagesTable packages={{ total: 4, items: [zope, zope, zope, zope] }} />),
    );
    expect(table).toContain('Downloads in Nov 2026 zope-interface 40 1,200,000');
    expect(table).not.toContain('week');
  });
});

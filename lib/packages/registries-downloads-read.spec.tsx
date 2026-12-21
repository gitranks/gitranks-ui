import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { rankedPackage } from '@/app/package/[registry]/[...name]/__fixtures__/package';
import { PackageScreen } from '@/app/package/[registry]/[...name]/components/package-screen';
import { buildPackageSEO, packageTitle } from '@/app/package/[registry]/[...name]/seo';
import { UsedByScreen } from '@/app/repo/[owner]/[name]/(tabs)/used-by/components/used-by-screen';
import { availabilityOf, findBadge } from '@/badge/v3/catalogue';
import type { PackageFacts } from '@/badge/v3/facts';
import { NOW, packagePypi } from '@/badge/v3/fixtures';
import { resolveParams } from '@/badge/v3/params';
import { firstPage, onePackage } from '@/components/dependents/dependents.fixtures';
import { packageMarkdownOf } from '@/lib/packages/package-markdown';
import { packageRankingFirstOrder, packageRankingOrdersOf } from '@/lib/packages/package-rankings';
import { downloadsUnitOf, REGISTRIES, type RegistryId, registryHasDownloads } from '@/lib/packages/registries';
import { isInvalidRankingPath } from '@/lib/routing/ranking-routes';
import type { PackagePageFieldsFragment, RepoPackageFieldsFragment } from '@/types/generated/operations';

vi.mock('@/components/layout/header/header', () => ({ Header: () => null }));
vi.mock('@/components/package-follow/follow-slot', () => ({ FollowSlot: () => null }));
vi.mock('@/app/package/[registry]/[...name]/components/package-updates-button', () => ({
  PackageUpdatesButton: () => null,
}));
vi.mock('@/app/package/[registry]/[...name]/components/package-badge-section', () => ({
  PackageBadgeSection: () => null,
}));
vi.mock('@/app/package/[registry]/[...name]/components/downloads-chart', () => ({ default: () => null }));
vi.mock('next/navigation', () => ({ usePathname: () => '/x', useRouter: () => ({ push: vi.fn() }) }));

const text = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replaceAll('&#x27;', "'")
    .replaceAll('&amp;', '&')
    .replace(/\s+/g, ' ')
    .trim();

/** The three registries whose downloads are read from a monthly read of the registry's own count. */
const READ_MONTHLY: readonly RegistryId[] = ['pub', 'nuget', 'rubygems'];

// A pub.dev package with its month's downloads and a downloads rank.
const pubPackage: PackagePageFieldsFragment = {
  ...rankedPackage,
  registry: 'PUB',
  name: 'http',
  ranks: { downloads: { rank: 3 }, dependentsStars: { rank: 1 }, dependents: { rank: 2 } },
};

describe('pub.dev, NuGet and RubyGems with their monthly downloads read', () => {
  it('rank packages by downloads first, like every registry that counts them', () => {
    for (const id of READ_MONTHLY) {
      expect(REGISTRIES[id].downloads, id).toBe('month');
      expect(downloadsUnitOf(id), id).toBe('month');
      expect(registryHasDownloads(id), id).toBe(true);
      expect(packageRankingOrdersOf(id)).toEqual(['downloads', 'dependents-stars', 'dependents']);
      expect(packageRankingFirstOrder(id)).toBe('downloads');
      expect(isInvalidRankingPath(`/packages/${id}/downloads/1`)).toBe(false);
    }
  });

  it("title, describe and draw a package's page with its downloads, and write them in its markdown", () => {
    expect(packageTitle('http', 'pub')).toBe('http - pub.dev package dependents, downloads and ranks');
    expect(packageTitle('Newtonsoft.Json', 'nuget')).toBe(
      'Newtonsoft.Json - NuGet package dependents, downloads and ranks',
    );
    expect(packageTitle('rails', 'rubygems')).toBe('rails - RubyGems package dependents, downloads and ranks');
    expect(buildPackageSEO(pubPackage, 'http', [], 'pub').metadata.description).toMatch(/download/i);

    const page = text(
      renderToStaticMarkup(
        <PackageScreen now={new Date('2026-12-04T00:00:00Z')} registry="pub" name="http" pkg={pubPackage} />,
      ),
    );
    expect(page).toContain('Ranks on pub.dev Beta All ranks #3 Downloads #1 Dependents’ stars #2 Dependents');
    expect(packageMarkdownOf(pubPackage, 'pub')).toMatch(/^- Downloads: /m);
  });

  it("show downloads on a repository's Used by tab when its packages are on pub.dev alone", () => {
    const pkg: RepoPackageFieldsFragment = {
      registry: 'PUB',
      name: 'http',
      dependents: 214,
      downloadsMonth: { month: '2026-11', count: 1_200_000 },
    };
    const packages = { ...onePackage, items: [pkg], downloadsMonth: { month: '2026-11', count: 1_200_000 } };
    const page = text(
      renderToStaticMarkup(
        <UsedByScreen nameWithOwner="dart-lang/http" packages={packages} firstPage={firstPage} now={new Date()} />,
      ),
    );
    expect(page).toContain('Read monthly; downloads from pub.dev by calendar month.');
  });

  it('offer the downloads badges PyPI offers, for the same counts', () => {
    for (const registry of READ_MONTHLY) {
      const pkg: PackageFacts = { ...packagePypi, registry, name: 'http' };
      for (const id of ['downloads', 'downloads-year', 'downloads-growth', 'downloads-per-star', 'downloads-card']) {
        const badge = findBadge('package', id);
        if (!badge) throw new Error(`no package ${id}`);
        const params = resolveParams(badge, new URLSearchParams());
        expect(availabilityOf(pkg, id, params, NOW), `${registry} ${id}`).toBe(
          availabilityOf(packagePypi, id, params, NOW),
        );
      }
      const downloads = findBadge('package', 'downloads');
      if (!downloads) throw new Error('no package downloads');
      expect(availabilityOf(pkg, 'downloads', resolveParams(downloads, new URLSearchParams()), NOW)).toBe('available');
    }
  });
});

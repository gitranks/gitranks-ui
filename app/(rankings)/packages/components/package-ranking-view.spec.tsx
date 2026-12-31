import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { downloadsRanking, packageRankingFacts } from '../__fixtures__/package-rankings';
import { PackageRankingFrame, PackageRankingScreen, registryTabOrderOf } from './package-ranking-view';

vi.mock('server-only', () => ({}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }), usePathname: () => '/packages' }));
vi.mock('@/components/layout/header/header', () => ({ Header: () => null }));
vi.mock('@/components/rankings/ranking-table/clickable-row', () => ({
  ClickableRow: ({ children }: { children: React.ReactNode }) => <tr>{children}</tr>,
}));

const PAGE = { registry: 'npm', registryLabel: 'npm', order: 'downloads' } as const;

/** A day the fixtures' next update and next read are still ahead of. */
const NOW = new Date('2026-12-05T00:00:00Z');

const jsonLdTypes = (html: string) =>
  [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map(
    ([, json]) => JSON.parse(json)['@type'],
  );

const visibleText = (html: string) =>
  html
    .replace(/<script[^>]*>.*?<\/script>/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/&#x27;/g, "'");

describe('PackageRankingFrame', () => {
  it('draws the title with its Beta pill, "Rank by" and the search in one row, and the note line', () => {
    const html = renderToStaticMarkup(
      <PackageRankingFrame {...PAGE} order="dependents-stars" dates={packageRankingFacts} now={NOW}>
        <p>page</p>
      </PackageRankingFrame>,
    );
    const text = visibleText(html);

    expect(html).toMatch(/<h1 [^>]*>Package Ranking · Dependents&#x27; stars<\/h1><span[^>]*>Beta<\/span>/);
    // The Beta tag only beside the title: no Beta notice.
    expect(html.match(/>Beta</g)).toHaveLength(1);
    expect(text).not.toContain('Package rankings are new');
    expect(text).toContain('Rank by');
    for (const order of ['downloads', 'dependents-stars', 'dependents']) {
      expect(html).toContain(`href="/packages/npm/${order}/1"`);
    }
    expect(html).toMatch(/data-state="active"[^>]*>Dependents&#x27; stars/);
    // The search's name is in its placeholder and its aria-label: no label above it.
    expect(html).toMatch(/<form aria-label="Go to a package"/);
    expect(html).toContain('aria-label="Go to a package"');
    expect(html).toContain('placeholder="Go to a package: react or @scope/name"');
    expect(html).not.toContain('<label');
    expect(html.indexOf('Rank by')).toBeLessThan(html.indexOf('placeholder="Go to a package'));
    expect(text).toContain(
      'Ranked by the stars of the repositories with 100+ stars that use them · Read November 16, 2026 · Next read starts December 17 · How we rank npm packages',
    );
    expect(html).toContain('href="/methodology/packages#npm"');
    expect(html).toContain('<nav aria-label="Registry">');
    expect(text).toContain('npmPyPIGocrates.iopub.devPackagistMaven CentralNuGetRubyGems');
    expect(html).toMatch(/aria-current="page"[^>]*>(<span[^>]*>)?<svg[^>]*>.*?<\/svg>npm</);
    expect(html).toContain('<p>page</p>');
  });
});

describe('the registry tabs', () => {
  it("lead to each registry's ranking in the same order, else by dependents' stars", () => {
    const html = renderToStaticMarkup(
      <PackageRankingFrame registry="npm" order="downloads" now={NOW}>
        <p>page</p>
      </PackageRankingFrame>,
    );

    expect(html).toContain('href="/packages/pypi/downloads/1"');
    expect(html).toContain('href="/packages/go/dependents-stars/1"');
    expect(html).toContain('href="/packages/maven/dependents-stars/1"');
  });

  it("lead back to each registry's first ranking from a registry with no downloads on its first ranking", () => {
    const html = renderToStaticMarkup(
      <PackageRankingFrame registry="go" order="dependents-stars" now={NOW}>
        <p>page</p>
      </PackageRankingFrame>,
    );

    // npm's downloads → Go → npm opens npm's downloads again, not the ranking Go fell back to.
    expect(html).toContain('href="/packages/npm/downloads/1"');
    expect(html).toContain('href="/packages/maven/dependents-stars/1"');
    expect(html).not.toContain('href="/packages/npm/dependents-stars/1"');
  });

  it('keep a ranking a visitor picked, wherever the registry has it', () => {
    expect(registryTabOrderOf('go', 'dependents', 'npm')).toBe('dependents');
    expect(registryTabOrderOf('npm', 'dependents-stars', 'pypi')).toBe('dependents-stars');
    expect(registryTabOrderOf('npm', 'dependents-stars', 'go')).toBe('dependents-stars');
    expect(registryTabOrderOf('npm', 'downloads', 'go')).toBe('dependents-stars');
    expect(registryTabOrderOf('npm', 'downloads', 'pypi')).toBe('downloads');
  });

  it('mark the registry shown, and its "Rank by" holds only its own orders', () => {
    const html = renderToStaticMarkup(
      <PackageRankingFrame registry="go" order="dependents-stars" now={NOW}>
        <p>page</p>
      </PackageRankingFrame>,
    );

    expect(html).toMatch(/aria-current="page"[^>]*href="\/packages\/go\/dependents-stars\/1"/);
    expect(html).not.toContain('href="/packages/go/downloads/1"');
    expect(html).toContain('href="/packages/go/dependents/1"');
    expect(html).toContain('href="/methodology/packages#go"');
    expect(visibleText(html)).not.toMatch(/Rank by.*Downloads/);
  });
});

describe('the downloads ranking note line', () => {
  it('names its month, when it was updated and the next update, and no date when they are not known', () => {
    const dated = visibleText(
      renderToStaticMarkup(
        <PackageRankingFrame registry="npm" order="downloads" dates={packageRankingFacts} now={NOW}>
          {null}
        </PackageRankingFrame>,
      ),
    );
    expect(dated).toContain(
      'Ranked by npm downloads in November 2026 · Updated December 3, 2026 · Next update January 3, 2027 · How we rank npm packages',
    );

    const undated = visibleText(
      renderToStaticMarkup(
        <PackageRankingFrame registry="npm" order="downloads" now={NOW}>
          {null}
        </PackageRankingFrame>,
      ),
    );
    expect(undated).toContain('Ranked by npm downloads in the last whole calendar month · How we rank npm packages');
    expect(undated).not.toMatch(/week|7 days/);
  });

  it('says the next update is in progress once its date has passed', () => {
    const late = visibleText(
      renderToStaticMarkup(
        <PackageRankingFrame
          registry="pypi"
          order="downloads"
          dates={packageRankingFacts}
          now={new Date('2027-01-03T09:00:00Z')}
        >
          {null}
        </PackageRankingFrame>,
      ),
    );
    expect(late).toContain(
      'Ranked by PyPI downloads in November 2026 · Updated December 3, 2026 · Next update in progress',
    );
  });
});

describe('the downloads ranking', () => {
  it('heads its column with the month and the change "Change", and says the month in its text', () => {
    const html = renderToStaticMarkup(
      <PackageRankingScreen
        registry="pypi"
        registryLabel="PyPI"
        order="downloads"
        page={1}
        rows={downloadsRanking}
        facts={packageRankingFacts}
        now={NOW}
      />,
    );
    const text = visibleText(html);

    expect(text).toContain('DownloadsNov 2026');
    expect(text).toContain('Change');
    expect(text).not.toContain('vs October');
    expect(text).not.toMatch(/week/i);
    expect(text).toContain('By downloads in November 2026, the top three are');
    expect(text).toContain('Which PyPI package is first by downloads in November 2026?');
    expect(text).toContain('moss-date, with 5,806,310 downloads in November 2026.');
    expect(text).toContain('Rank is based on PyPI downloads in November 2026.');
    expect(text).toContain(
      'Downloads are counted by calendar month; these are of November 2026. Next update January 3, 2027.',
    );
    expect(html).toContain('href="/package/pypi/moss-date"');
  });
});

describe('the dependents ranking', () => {
  it("says the read's date and the next read, not the downloads' month", () => {
    const text = visibleText(
      renderToStaticMarkup(
        <PackageRankingScreen
          {...PAGE}
          order="dependents"
          page={1}
          rows={downloadsRanking}
          facts={packageRankingFacts}
          now={NOW}
        />,
      ),
    );
    expect(text).toContain('Only npm, only direct dependents, read November 16, 2026. ');
    expect(text).toContain('The next read starts December 17, 2026.');
    expect(text).not.toContain('downloads in');
  });
});

describe('PackageRankingScreen', () => {
  it('draws the first page with its summary, its questions and their structured data', () => {
    const html = renderToStaticMarkup(
      <PackageRankingScreen {...PAGE} page={1} rows={downloadsRanking} facts={packageRankingFacts} now={NOW} />,
    );
    const text = visibleText(html);

    expect(jsonLdTypes(html)).toEqual(['ItemList', 'BreadcrumbList', 'FAQPage']);
    expect(text).toContain('At the latest monthly read, 41,870 npm packages are used directly');
    expect(text).toContain(
      'Only npm, only direct dependents, downloads in November 2026. Ranks as of December 3, 2026. Next update January 3, 2027.',
    );
    expect(text).toContain('moss-date, with 5,806,310 downloads in November 2026.');
    expect(text).toContain('Which npm package is first by downloads in November 2026?');
    // Twelve rows are less than a page: no next page.
    expect(html).not.toContain('aria-label="Go to next page"');
  });

  it('draws a later page with the way back and no summary or questions, its column still naming the month', () => {
    const html = renderToStaticMarkup(
      <PackageRankingScreen {...PAGE} page={2} rows={downloadsRanking} facts={packageRankingFacts} now={NOW} />,
    );

    expect(jsonLdTypes(html)).toEqual(['ItemList', 'BreadcrumbList']);
    expect(html).toContain('href="/packages/npm/downloads/1"');
    expect(html).toContain('Nov 2026');
    expect(html).not.toContain('data-testid="ranking-stats"');
    expect(html).not.toContain('Questions');
  });

  it('draws one state when the ranking cannot be read now, and another before anything is ranked', () => {
    const unavailable = visibleText(
      renderToStaticMarkup(<PackageRankingScreen {...PAGE} page={1} rows={undefined} now={NOW} />),
    );
    expect(unavailable).toBe('Package rankings are not available right nowTry again in a few minutes.');

    const empty = visibleText(renderToStaticMarkup(<PackageRankingScreen {...PAGE} page={1} rows={[]} now={NOW} />));
    expect(empty).toContain('No packages are ranked yet');
  });
});

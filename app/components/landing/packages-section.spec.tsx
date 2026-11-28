import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { landingGo, landingNpm, landingPackages } from './__fixtures__/packages';
import { PackagesSection } from './packages-section';

/** Markup's text as a visitor reads it: the character references React writes, turned back. */
const plain = (html: string) => html.replaceAll('&#x27;', "'").replaceAll('&amp;', '&');
const text = (html: string) =>
  plain(html)
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

describe("the home page's package block", () => {
  const html = plain(renderToStaticMarkup(<PackagesSection {...landingPackages} />));

  it('says what is new, how many packages are ranked across registries, and the registries listed for now', () => {
    expect(html).toContain('aria-labelledby="packages"');
    expect(html).toContain('Package rankings');
    expect(html).toContain('The packages open source runs on');
    // npm's 41,870 and Go's 9,412.
    expect(text(html)).toContain('51,282 packages, ranked by downloads and by the GitHub repositories');
    expect(html).toContain(
      'npm, PyPI, Go, crates.io, pub.dev, Packagist, Maven Central, NuGet and RubyGems for now. More registries are on the way.',
    );
    expect(html).toContain('By downloads in each calendar month, by the stars of the repositories that use a package');
    expect(html).not.toMatch(/week/i);
  });

  it('has one call to action, into the package rankings', () => {
    expect(html.match(/href="\/packages"/g)).toHaveLength(1);
    expect(html).toContain('See package rankings');
  });

  it("puts the registries in a row of buttons inside the card, each with its boards in the page's HTML", () => {
    expect(html).toContain('aria-label="Registry"');
    expect(html).toMatch(/<button[^>]*role="tab"[^>]*>.*?npm<\/button>/);
    expect(html).toMatch(/<button[^>]*role="tab"[^>]*>.*?Go<\/button>/);
    expect(html).toContain('Top npm packages');
    expect(html).toContain('Top Go packages');
    expect(html).toContain('href="/package/go/github.com/mossbyte/moss-date"');
    expect(html).toContain('href="/packages/go/dependents-stars/1"');
  });

  it("tabs npm's three rankings in the rankings' own order, the month in the column and the foot", () => {
    for (const tab of ['Downloads', "Dependents' stars", 'Dependents']) expect(html).toContain(`>${tab}</button>`);
    expect(html.indexOf('>Downloads</button>')).toBeLessThan(html.indexOf(">Dependents' stars</button>"));
    for (const by of ['downloads', 'dependents-stars', 'dependents']) {
      expect(html).toContain(`href="/packages/npm/${by}/1"`);
    }
    expect(html).toContain('href="/package/npm/moss-date"');
    expect(html).toContain('href="/package/npm/@orbit/fetch"');
    expect(html).toContain('<span>Downloads in November</span>');
    expect(html).toContain('Downloads in November 2026 · Next update January 3, 2027');
    expect(html).toContain(
      'Stars of the repositories with 100+ stars that use it, added up · Read November 16, 2026 · Next read starts December 17',
    );
  });

  it('opens on the registry asked for, a registry without downloads on its dependents’ stars', () => {
    const go = plain(renderToStaticMarkup(<PackagesSection {...landingPackages} open="go" />));
    expect(go).toMatch(/aria-selected="true"[^>]*>.*?Go<\/button>/);
    expect(go).toMatch(/aria-selected="true"[^>]*>Dependents' stars<\/button>/);
    expect(renderToStaticMarkup(<PackagesSection {...landingPackages} />)).toMatch(
      /aria-selected="true"[^>]*>.*?npm<\/button>/,
    );
  });

  it('says the next update is in progress once its date has passed', () => {
    const late = plain(
      renderToStaticMarkup(<PackagesSection registries={[landingNpm]} readAt="2027-01-04T00:00:00.000Z" />),
    );
    expect(late).toContain('Downloads in November 2026 · Next update in progress');
    expect(late).toContain('Next read in progress');
  });

  it('shows at most five rows a ranking, numbers compact with the full number on hover; no row of one registry', () => {
    const many = {
      ...landingNpm.boards[0],
      rows: [
        ...landingNpm.boards[0].rows,
        ...landingNpm.boards[0].rows.map((row) => ({ ...row, name: `${row.name}-2` })),
      ],
    };
    const one = renderToStaticMarkup(
      <PackagesSection
        registries={[{ ...landingNpm, boards: [many], ranked: null, dates: null }]}
        readAt="2026-12-05"
      />,
    );
    expect(one.match(/<li class="flex items-center/g)).toHaveLength(5);
    expect(one).toContain('title="5,806,310">5.8M<');
    expect(plain(one)).toContain('Packages, ranked by downloads');
    expect(one).toContain('Downloads in the last whole calendar month');
    expect(one).not.toContain('aria-label="Registry"');
    // No registry panel either: the one panel is the board's, labelled by its own tab.
    expect(one.match(/role="tabpanel"/g)).toHaveLength(1);
    for (const [, id] of one.matchAll(/aria-labelledby="([^"]+)"/g)) expect(one).toContain(`id="${id}"`);
  });

  it('draws nothing with no ranking to show', () => {
    expect(renderToStaticMarkup(<PackagesSection registries={[]} readAt="2026-12-05" />)).toBe('');
    expect(landingGo.boards[0].order).toBe('dependents-stars');
  });
});

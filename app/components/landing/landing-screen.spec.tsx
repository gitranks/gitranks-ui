import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

const stub =
  (name: string) =>
  ({ contribute }: { contribute?: boolean }) => (
    <div data-part={name} data-contribute={contribute === undefined ? undefined : String(contribute)} />
  );

vi.mock('@/components/layout/header/header', () => ({ Header: stub('header') }));
vi.mock('./container', () => ({
  Container: ({ children }: { children: unknown }) => <div data-part="container">{children as never}</div>,
}));
vi.mock('./badges-section', () => ({ BadgesSection: stub('badges') }));
vi.mock('./faq-section', () => ({ FaqSection: stub('faq') }));
vi.mock('./hero', () => ({ Hero: stub('hero') }));
vi.mock('./insights-section', () => ({ InsightsSection: stub('insights') }));
vi.mock('./insight-ticker', () => ({ InsightTicker: stub('ticker') }));
vi.mock('./leaderboard-section', () => ({ LeaderboardSection: stub('leaderboard') }));
vi.mock('./organizations-section', () => ({ OrganizationsSection: stub('orgs') }));
vi.mock('./places-section', () => ({ PlacesSection: stub('places') }));
vi.mock('./support-strip', () => ({ SupportStrip: stub('support') }));
vi.mock('./tiers-section', () => ({ TiersSection: stub('tiers') }));
vi.mock('./updates-section', () => ({ UpdatesSection: stub('updates') }));
vi.mock('./packages-section', () => ({ PackagesSection: stub('packages') }));
vi.mock('./repos-section', () => ({ ReposSection: stub('repos') }));
vi.mock('./products-block-live', () => ({ ProductsBlockLive: stub('products-block') }));

const { landingData } = await import('./__fixtures__/landing');
const { LandingScreen } = await import('./landing-screen');

/** The page's parts, top to bottom, by name. */
const partsOf = (html: string) => [...html.matchAll(/data-part="([a-z-]+)"/g)].map((match) => match[1]);

describe('LandingScreen', () => {
  it('draws the block for Contribute and Learn directly under the hero, then the packages', () => {
    const parts = partsOf(renderToStaticMarkup(<LandingScreen {...landingData} contribute />));
    expect(parts.slice(0, 6)).toEqual(['header', 'ticker', 'hero', 'products-block', 'container', 'packages']);
    expect(parts.filter((part) => part === 'products-block')).toHaveLength(1);
  });

  it('tells the block whether Contribute is launched, so its card is drawn only then', () => {
    expect(renderToStaticMarkup(<LandingScreen {...landingData} contribute />)).toContain(
      'data-part="products-block" data-contribute="true"',
    );
    expect(renderToStaticMarkup(<LandingScreen {...landingData} contribute={false} />)).toContain(
      'data-part="products-block" data-contribute="false"',
    );
  });

  it('keeps the block under the hero when no package ranking could be read', () => {
    const parts = partsOf(renderToStaticMarkup(<LandingScreen {...landingData} packages={null} contribute />));
    expect(parts.slice(0, 6)).toEqual(['header', 'ticker', 'hero', 'products-block', 'container', 'leaderboard']);
  });
});

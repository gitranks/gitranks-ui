import { withBadgeFacts } from '../images';
import type { Screen } from '../registry';
import { landingData } from '@/app/components/landing/__fixtures__/landing';
import { landingPackages } from '@/app/components/landing/__fixtures__/packages';
import { LandingScreen } from '@/app/components/landing/landing-screen';
import { PackagesSection } from '@/app/components/landing/packages-section';
import { orgBig, repoBig, userBig, userMid } from '@/badge/v3/fixtures';
import type { RegistryId } from '@/lib/packages/registries';
import { unsungHero } from '@/lib/unsung-hero/__fixtures__/hero';

// The README mock draws today's #1s; the signed-in viewer's card and badges are theirs (`viewerRankCard`).
for (const facts of [userBig, repoBig, orgBig]) withBadgeFacts(facts);
withBadgeFacts({ ...userMid, login: 'octocat' });

const SOURCES = [
  'app/components/landing/landing-screen.tsx',
  'app/components/landing/insight-ticker.tsx',
  'app/components/landing/container.tsx',
  'app/components/landing/hero.tsx',
  'app/components/landing/leaderboard-section.tsx',
  'app/components/landing/insights-section.tsx',
  'app/components/landing/organizations-section.tsx',
  'app/components/landing/places-section.tsx',
  'app/components/landing/badges-section.tsx',
  'app/components/landing/tiers-section.tsx',
  'app/components/landing/updates-section.tsx',
  'app/components/landing/faq-section.tsx',
  'app/components/landing/support-strip.tsx',
  'app/components/landing/hero-aside.tsx',
  'app/components/landing/unsung-hero-card.tsx',
  'app/components/landing/your-rank-card.tsx',
  'app/components/landing/example-cards.tsx',
  'app/components/landing/rank-facts.tsx',
  'app/components/landing/packages-section.tsx',
  'app/components/landing/products-block-live.tsx',
  'app/components/landing/products-block.tsx',
  'app/components/landing/readme-section.tsx',
  'app/components/landing/repos-section.tsx',
];

/** The home page's package block alone, at the page's width, opened on one registry. */
const packagesBlock = (open: RegistryId) => () => (
  <div className="mx-auto w-full max-w-7xl px-4">
    <PackagesSection {...landingPackages} open={open} />
  </div>
);

export const LANDING_SCREENS: Screen[] = [
  {
    id: 'landing',
    title: 'Landing',
    area: 'landing',
    route: '/',
    sources: SOURCES,
    states: [
      {
        id: 'signed-in',
        title: 'Signed in, with the package rankings',
        path: '/',
        height: 7500,
        render: () => <LandingScreen {...landingData} contribute />,
      },
      {
        id: 'signed-out',
        title: 'Signed out: the block for Contribute and Learn under the hero',
        path: '/',
        signedOut: true,
        height: 7500,
        render: () => <LandingScreen {...landingData} contribute />,
      },
      {
        id: 'unsung-hero',
        title: 'Unsung hero of the week, signed in or out',
        path: '/',
        signedOut: true,
        height: 6700,
        render: () => <LandingScreen {...landingData} contribute hero={unsungHero} />,
      },
      {
        id: 'signed-out-phone',
        title: 'Signed out · phone',
        path: '/',
        signedOut: true,
        width: 390,
        height: 7300,
        render: () => <LandingScreen {...landingData} contribute />,
      },
    ],
  },
  {
    id: 'landing-packages',
    title: 'Landing · package block',
    area: 'landing',
    route: '/',
    sources: ['app/components/landing/packages-section.tsx', 'app/components/landing/landing-data.ts'],
    states: [
      {
        id: 'downloads',
        title: 'A registry with downloads (npm): the month and the next update',
        path: '/',
        height: 1000,
        render: packagesBlock('npm'),
      },
      {
        id: 'no-downloads',
        title: "A registry without downloads (Go): dependents' stars and the read dates",
        path: '/',
        height: 1000,
        render: packagesBlock('go'),
      },
      {
        id: 'downloads-phone',
        title: 'A registry with downloads · phone',
        path: '/',
        width: 390,
        height: 1700,
        render: packagesBlock('npm'),
      },
    ],
  },
];

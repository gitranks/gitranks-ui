import { describe, expect, it, vi } from 'vitest';

import { buildProfileTabSEO } from './seo';
import { globalFacts, numbersThreeFacts, tierFacts } from '@/lib/profile-share/__fixtures__/share-card';
import { type ShareCard, type ShareCardFacts, shareCardOf, shareCardVersionOf } from '@/lib/profile-share/share-card';

// The site origin is read once, when the module loads.
vi.hoisted(() => {
  process.env.NEXT_PUBLIC_URI = 'https://gitranks.test';
});

type User = Parameters<typeof buildProfileTabSEO>[1];

const user = (overrides: Partial<User> = {}): User => ({
  githubId: '1',
  login: 'Octo-Cat',
  name: 'Octo Cat',
  country: 'Germany',
  websiteUrl: 'octo.example',
  socialAccounts: {
    totalCount: 2,
    nodes: [
      { provider: 'TWITTER', displayName: '@octo', url: 'https://twitter.com/octo' },
      { provider: 'GENERIC', displayName: 'broken', url: 'not a url' },
    ],
  },
  rankGlobal: { s: 10, c: 20, f: 30 },
  rankCountry: { s: 1, c: 2, f: 3 },
  ...overrides,
});

const pageOf = (jsonLd: object[]) => jsonLd[0] as Record<string, unknown>;
const personOf = (jsonLd: object[]) => (jsonLd[0] as { mainEntity: Record<string, unknown> }).mainEntity;

describe('buildProfileTabSEO', () => {
  it('canonicalizes to the stored login', () => {
    const { metadata } = buildProfileTabSEO('ranks', user(), null);

    expect(metadata.alternates?.canonical).toBe('/profile/Octo-Cat/ranks');
    expect(metadata.title).toBe('Octo-Cat (Octo Cat) - Ranks');
  });

  it('titles and canonicalizes the country variant', () => {
    const { metadata } = buildProfileTabSEO('ranks', user(), null, 'country');

    expect(metadata.alternates?.canonical).toBe('/profile/Octo-Cat/ranks/country');
    expect(metadata.title).toBe('Octo-Cat (Octo Cat) - Ranks in Germany');
    expect(metadata.description).toBe('Ranks in Germany: Stars Rank 1st. Contributor Rank 2nd. Followers Rank 3rd.');
  });

  it('points a country variant without a country at the global tab', () => {
    const { metadata } = buildProfileTabSEO('overview', user({ country: null }), null, 'country');

    expect(metadata.alternates?.canonical).toBe('/profile/Octo-Cat');
  });

  it('describes the person with the login as a fallback name and valid sameAs links', () => {
    const person = personOf(buildProfileTabSEO('overview', user({ name: '' }), null).jsonLd);

    expect(person.name).toBe('Octo-Cat');
    expect(person.alternateName).toBe('Octo-Cat');
    expect(person.sameAs).toEqual(['https://github.com/Octo-Cat', 'https://octo.example', 'https://twitter.com/octo']);
  });

  describe('link preview and JSON-LD image', () => {
    const shareCard = (facts: ShareCardFacts) => shareCardOf({ ...facts, login: 'Octo-Cat' }) as ShareCard;
    const global = shareCard(globalFacts);
    const card = `https://gitranks.test/profile/Octo-Cat/card.png?v=${shareCardVersionOf(global)}`;
    const avatar = 'https://gitranks.test/api/avatar/Octo-Cat';
    const ranked = (overrides: Partial<User> = {}) => user({ s: 120, c: 40, f: 3, ...overrides });
    const AVATAR = {
      '@type': 'ImageObject',
      '@id': 'https://gitranks.test/profile/Octo-Cat#avatar',
      url: avatar,
      contentUrl: avatar,
      caption: 'GitHub avatar of Octo Cat (@Octo-Cat)',
    };
    const CARD = {
      '@type': 'ImageObject',
      '@id': 'https://gitranks.test/profile/Octo-Cat#card',
      url: card,
      contentUrl: card,
      encodingFormat: 'image/png',
      width: 1200,
      height: 630,
      caption: 'Octo-Cat on GitRanks: #850 in the world by stars',
    };
    const TABS = ['overview', 'ranks', 'repositories', 'languages'] as const;

    it('shows the share picture at its current address, 1200×630, on every tab and its country variant', () => {
      for (const tab of TABS) {
        for (const scope of ['global', 'country'] as const) {
          const { metadata } = buildProfileTabSEO(tab, ranked(), global, scope);

          expect(metadata.openGraph, `${tab} ${scope}`).toMatchObject({
            type: 'profile',
            images: [{ url: card, width: 1200, height: 630, alt: CARD.caption }],
          });
          expect(metadata.twitter).toMatchObject({ card: 'summary_large_image', images: metadata.openGraph?.images });
        }
      }
    });

    it('makes a link that chose its picture its own canonical and preview address, kept out of search', () => {
      const chosen = shareCardOf(
        { ...globalFacts, login: 'Octo-Cat' },
        { lead: 'country-s', theme: 'dark' },
      ) as ShareCard;
      const { metadata } = buildProfileTabSEO('overview', ranked(), chosen);
      const image = `https://gitranks.test/profile/Octo-Cat/card.png?lead=country-s&theme=dark&v=${shareCardVersionOf(chosen)}`;
      expect(metadata.alternates?.canonical).toBe('/profile/Octo-Cat?card=country-s&theme=dark');
      expect(metadata.robots).toMatchObject({ index: false, follow: true });
      expect(metadata.openGraph).toMatchObject({
        url: '/profile/Octo-Cat?card=country-s&theme=dark',
        images: [{ url: image, width: 1200, height: 630, alt: 'Octo-Cat on GitRanks: #3 in Vietnam by stars' }],
        description: expect.stringMatching(/^#3 in Vietnam by stars\. /),
      });
      expect(metadata.twitter).toMatchObject({ images: [{ url: image }] });
      const plain = buildProfileTabSEO('overview', ranked(), global).metadata;
      expect(plain.openGraph?.url).toBe('/profile/Octo-Cat');
      expect(plain.alternates?.canonical).toBe('/profile/Octo-Cat');
      expect(plain.robots).toMatchObject({ index: true });
    });

    it('never points at the old profile card address', () => {
      const { metadata, jsonLd } = buildProfileTabSEO('overview', ranked(), global);

      expect(JSON.stringify([metadata, jsonLd])).not.toContain('profile-card.png');
    });

    it('lists the avatar, then the share picture, as the person image', () => {
      expect(personOf(buildProfileTabSEO('overview', ranked(), global).jsonLd).image).toEqual([AVATAR, CARD]);
    });

    it("names the avatar every tab draws as its primary image, by the overview's image ids", () => {
      expect(pageOf(buildProfileTabSEO('overview', ranked(), global).jsonLd)).toEqual({
        '@context': 'https://schema.org',
        '@type': 'ProfilePage',
        url: 'https://gitranks.test/profile/Octo-Cat',
        name: 'Octo-Cat (Octo Cat) - GitHub Analytics',
        description: expect.any(String),
        primaryImageOfPage: { '@id': AVATAR['@id'] },
        mainEntity: {
          '@type': 'Person',
          name: 'Octo Cat',
          alternateName: 'Octo-Cat',
          url: 'https://gitranks.test/profile/Octo-Cat',
          image: [AVATAR, CARD],
          sameAs: ['https://github.com/Octo-Cat', 'https://octo.example', 'https://twitter.com/octo'],
        },
      });
      for (const tab of ['ranks', 'repositories', 'languages'] as const) {
        const page = pageOf(buildProfileTabSEO(tab, ranked(), global, 'country').jsonLd);

        const person = (page['@type'] === 'ProfilePage' ? page.mainEntity : page.about) as { image: unknown };

        expect(page.primaryImageOfPage).toEqual({ '@id': AVATAR['@id'] });
        expect(person.image).toEqual([AVATAR, CARD]);
      }
    });

    it('captions a tier and the numbers card in their own words', () => {
      expect(buildProfileTabSEO('ranks', ranked(), shareCard(tierFacts)).metadata.openGraph).toMatchObject({
        images: [{ alt: 'Octo-Cat on GitRanks: Expert · top 8% by contributions' }],
      });
      expect(buildProfileTabSEO('ranks', ranked(), shareCard(numbersThreeFacts)).metadata.openGraph).toMatchObject({
        images: [{ alt: 'Octo-Cat on GitRanks: 412 stars · 37 contribution stars · 120 followers' }],
      });
    });

    it('falls back to the avatar on every tab for a profile with no share picture', () => {
      for (const tab of TABS) {
        const { metadata, jsonLd } = buildProfileTabSEO(tab, ranked(), null);

        expect(metadata.openGraph, tab).toMatchObject({ images: [{ url: avatar, alt: AVATAR.caption }] });
        expect(metadata.twitter).toMatchObject({ images: [{ url: avatar }] });
        const page = pageOf(jsonLd);
        const person = (page['@type'] === 'ProfilePage' ? page.mainEntity : page.about) as { image: unknown };
        expect(person.image).toEqual(AVATAR);
      }
    });

    describe('the preview description', () => {
      const withRanks = () =>
        ranked({ repositoriesCount: 7, rankGlobal: { s: 10, c: 20, f: 30 }, rankCountry: { s: 1, c: 2, f: 3 } });

      it('opens the overview with the lead in place of the rank; the search description stays as it was', () => {
        const { metadata } = buildProfileTabSEO('overview', withRanks(), global);

        expect(metadata.description).toBe('Global rank: 10th. ⭐120 owned. ⭐40 contributed. 👥3 followers.');
        expect(metadata.openGraph?.description).toBe(
          '#850 in the world by stars. ⭐120 owned. ⭐40 contributed. 👥3 followers.',
        );
        expect(metadata.twitter?.description).toBe(metadata.openGraph?.description);
        expect(buildProfileTabSEO('overview', withRanks(), global, 'country').metadata.openGraph?.description).toBe(
          '#850 in the world by stars. ⭐120 owned. ⭐40 contributed. 👥3 followers.',
        );
      });

      it("opens every other tab with the lead, before the tab's own words", () => {
        const { metadata } = buildProfileTabSEO('ranks', withRanks(), global, 'country');

        expect(metadata.description).toBe(
          'Ranks in Germany: Stars Rank 1st. Contributor Rank 2nd. Followers Rank 3rd.',
        );
        expect(metadata.openGraph?.description).toBe(
          '#850 in the world by stars. Ranks in Germany: Stars Rank 1st. Contributor Rank 2nd. Followers Rank 3rd.',
        );
        expect(buildProfileTabSEO('repositories', withRanks(), global).metadata.openGraph?.description).toBe(
          '#850 in the world by stars. Repositories: 7.',
        );
      });

      it("drops the overview's rank for the numbers card, whose counts follow anyway", () => {
        const { metadata } = buildProfileTabSEO('overview', withRanks(), shareCard(numbersThreeFacts));

        expect(metadata.openGraph?.description).toBe('⭐120 owned. ⭐40 contributed. 👥3 followers.');
        expect(
          buildProfileTabSEO('ranks', withRanks(), shareCard(numbersThreeFacts)).metadata.openGraph?.description,
        ).toBe(
          '412 stars · 37 contribution stars · 120 followers. Ranks: Stars Rank 10th. Contributor Rank 20th. Followers Rank 30th.',
        );
      });

      it('keeps the description as it was without a share picture', () => {
        const { metadata } = buildProfileTabSEO('overview', withRanks(), null);

        expect(metadata.openGraph?.description).toBe(metadata.description);
        expect(metadata.twitter?.description).toBe(metadata.description);
      });
    });
  });
});

import type { ReactElement, ReactNode } from 'react';

import type { Screen } from '../registry';
import { strongOverview } from './profile';
import { strongProfile } from '@/app/profile/[login]/__fixtures__/overview';
import { buildProfileTabSEO } from '@/app/profile/[login]/seo';
import { ProfileShareCard } from '@/components/profile-share/profile-share-card';
import { SharePanel, type SharePanelProps } from '@/components/profile-share/share-panel';
import {
  countryFacts,
  countryLanguageFacts,
  GLOBAL_USERS,
  globalFacts,
  heldFacts,
  languageFacts,
  longFacts,
  manyFacts,
  numbersFacts,
  numbersOneFacts,
  numbersThreeFacts,
  ranksOf,
  tierFacts,
} from '@/lib/profile-share/__fixtures__/share-card';
import { profileSharePath } from '@/lib/profile-share/paths';
import { type ShareCardFacts, shareCardOf, shareCardOptionsOf } from '@/lib/profile-share/share-card';
import type { ShareCardTheme, ShareCardVariant } from '@/lib/profile-share/share-card.types';
import { avatarPath } from '@/lib/routing/avatar-path';
import { absoluteUrl } from '@/lib/seo/site';

/*
 * A profile's share picture, as a posted link shows it: one per lead, the numbers card with one and three counts,
 * held stars and long words. 1,200 by 630, light colours only, drawn at half size.
 */

/** A profile's picture; nothing when it has nothing to draw. Its avatar is the profile's, drawn as an identicon. */
function Picture({ facts, lead, theme }: { facts: ShareCardFacts; lead?: ShareCardVariant; theme?: ShareCardTheme }) {
  const card = shareCardOf(facts, { lead, theme });
  return card ? <ProfileShareCard card={card} avatar={avatarPath(card.login)} /> : <div />;
}

/** A picture at half its size, as a post shows it. */
function Half({ children, framed = false }: { children: ReactElement; framed?: boolean }) {
  return (
    <div
      className={framed ? 'overflow-hidden rounded-xl border' : 'overflow-hidden'}
      style={{ width: 600, height: 315 }}
    >
      <div style={{ width: 1200, height: 630, transform: 'scale(.5)', transformOrigin: 'top left' }}>{children}</div>
    </div>
  );
}

/** One case: its name and what it shows above, then the picture. */
function Case({ title, caption, children }: { title: string; caption: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2" style={{ width: 602 }}>
      <span className="text-sm font-semibold text-foreground">{title}</span>
      <span className="text-sm text-muted-foreground">{caption}</span>
      {children}
    </div>
  );
}

/** A case drawn framed at half size. */
const Framed = ({
  title,
  caption,
  facts,
  theme,
}: {
  title: string;
  caption: string;
  facts: ShareCardFacts;
  theme?: ShareCardTheme;
}) => (
  <Case title={title} caption={caption}>
    <Half framed>
      <Picture facts={facts} theme={theme} />
    </Half>
  </Case>
);

/** The strong profile's overview, posted: the picture, then the page's preview title and description. */
function Post() {
  const facts = { ...globalFacts, login: strongProfile.login };
  const preview = buildProfileTabSEO('overview', strongProfile, shareCardOf(facts)).metadata.openGraph ?? {};
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border bg-card" style={{ width: 602 }}>
      <Half>
        <Picture facts={facts} />
      </Half>
      <div className="flex flex-col gap-0.5 border-t px-4 py-3">
        <span className="text-xs text-muted-foreground">gitranks.com</span>
        <span className="text-sm font-semibold text-foreground">{String(preview.title ?? '')}</span>
        <span className="text-sm text-muted-foreground">{String(preview.description ?? '')}</span>
      </div>
    </div>
  );
}

/** A world rank by contributions: the words step down to 36px. */
const contributionsFacts: ShareCardFacts = {
  ...globalFacts,
  login: 'dev-sharma',
  country: null,
  rankGlobal: ranksOf({ s: 504_343, c: Math.round(GLOBAL_USERS.c * 0.0005), f: 1_900_000 }),
  rankCountry: null,
  tiersCountry: null,
};

/** The strong profile's share facts, with a lead from every rung. */
const shareFacts: ShareCardFacts = { ...manyFacts, login: strongProfile.login, country: strongProfile.country ?? null };

/**
 * The Share dialog drawn open over the profile: a portal renders nothing on the server, so the board draws the
 * dialog's box around the dialog's own panel. `width` is the picture's, inside the box.
 */
function OpenShare({
  facts = shareFacts,
  lead,
  theme = 'light',
  width = 510,
  phone = false,
  ...panel
}: { facts?: ShareCardFacts; lead?: ShareCardVariant; width?: number; phone?: boolean } & Partial<
  Omit<SharePanelProps, 'lead' | 'picture' | 'options' | 'url' | 'download'>
>) {
  const options = shareCardOptionsOf(facts);
  const asked = { lead: lead === options[0].variant ? undefined : lead, theme };
  return (
    <div className="relative overflow-hidden" style={{ height: phone ? 844 : 940 }}>
      {strongOverview}
      <div className="absolute inset-0 flex items-center justify-center bg-black/50 px-4">
        <div
          role="dialog"
          aria-label="Share this profile"
          className="grid w-full rounded-xl border bg-background p-6 shadow-lg max-sm:p-4 sm:max-w-[560px]"
        >
          <SharePanel
            {...panel}
            picture={
              <div
                style={{ width: 1200, height: 630, transform: `scale(${width / 1200})`, transformOrigin: 'top left' }}
              >
                <Picture facts={facts} lead={lead} theme={theme} />
              </div>
            }
            options={options}
            lead={lead ?? options[0].variant}
            theme={theme}
            url={absoluteUrl(profileSharePath(facts.login, asked))}
            download={{ href: `/profile/${facts.login}/card.png`, name: `${facts.login}-gitranks.png` }}
          />
        </div>
      </div>
    </div>
  );
}

/** A dark picture on the colours of two feeds: the black one and the grey one. */
const OnFeed = ({ color, name, facts }: { color: string; name: string; facts: ShareCardFacts }) => (
  <Case title={name} caption="The picture as a post shows it there, at half size.">
    <div className="rounded-xl p-6" style={{ background: color }}>
      <div className="overflow-hidden rounded-xl" style={{ width: 552, height: 290 }}>
        <div style={{ width: 1200, height: 630, transform: 'scale(.46)', transformOrigin: 'top left' }}>
          <Picture facts={facts} theme="dark" />
        </div>
      </div>
    </div>
  </Case>
);

export const PROFILE_SHARE_SCREENS: Screen[] = [
  {
    id: 'profile-share',
    title: "A profile's share picture",
    area: 'profile',
    route: '/profile/[login]/card.png',
    sources: [
      'components/profile-share/profile-share-card.tsx',
      'components/profile-share/profile-card-response.tsx',
      'lib/profile-share/share-card.ts',
      'lib/profile-share/share-card-layout.ts',
      'lib/social-card/card-parts.tsx',
      'app/profile/[login]/seo.ts',
    ],
    states: [
      {
        id: 'pictures',
        title: 'One picture per lead, the numbers card with one and three counts, held stars and long words',
        path: `/profile/${strongProfile.login}`,
        signedOut: true,
        width: 1340,
        height: 2620,
        render: () => (
          <main className="mx-auto flex w-full flex-col gap-10 px-4 pt-8 pb-16" style={{ maxWidth: 1340 }}>
            <header className="flex flex-col gap-2">
              <h1 className="text-3xl font-bold tracking-tight" style={{ margin: 0 }}>
                A profile’s share picture
              </h1>
              <p className="text-sm text-muted-foreground" style={{ margin: 0, maxWidth: '95ch' }}>
                The picture a link to any tab of a profile shows when someone posts it, drawn at half size. It leads
                with the person’s strongest fact; the real picture is 1,200 by 630, in light colours only.
              </p>
            </header>
            <section className="flex flex-wrap items-start" style={{ gap: '44px 32px' }}>
              <Case
                title="1 · A world rank, with the next fact"
                caption="#1,000 or better. The best fact of the nearest rung below comes second: here the country rank."
              >
                <Post />
              </Case>
              <Framed
                title="2 · A country rank"
                caption="#100 or better, in the top tenth of the country’s list. The tier comes second, never on the lead’s own list: here the world’s followers, not Vietnam’s again."
                facts={countryFacts}
              />
              <Framed
                title="3 · A language rank worldwide, with no second line"
                caption="#100 or better, in the top tenth of the language’s list; nothing below it qualifies."
                facts={languageFacts}
              />
              <Framed
                title="4 · A language rank in the country"
                caption="#10 or better, on a list of 100 or more. A tier of Pro or above comes second."
                facts={countryLanguageFacts}
              />
              <Framed
                title="5 · A tier, with no second line"
                caption="Pro or above on some list: the highest tier, then the smaller share."
                facts={tierFacts}
              />
              <Framed
                title="6 · The numbers card, two counts"
                caption="Everyone else: the counts above zero as figures, and the top language."
                facts={numbersFacts}
              />
            </section>
            <section className="flex flex-col gap-5 border-t pt-6">
              <h2 className="text-lg font-semibold" style={{ margin: 0 }}>
                The numbers card, and held stars
              </h2>
              <div className="flex flex-wrap items-start" style={{ gap: '44px 32px' }}>
                <Framed
                  title="One count"
                  caption="The figure is larger; with no language, the line under it is left out."
                  facts={numbersOneFacts}
                />
                <Framed
                  title="Three counts"
                  caption="Stars, contribution stars, followers: set closer, so the row stays inside the centre square. Larger counts step the figures down; a figure never wraps."
                  facts={numbersThreeFacts}
                />
                <Framed
                  title="Stars under review"
                  caption="#40 in the country by stars does not lead, nor any language: the followers’ tier does. No mark."
                  facts={heldFacts}
                />
              </div>
            </section>
            <section className="flex flex-col gap-5 border-t pt-6">
              <h2 className="text-lg font-semibold" style={{ margin: 0 }}>
                Long words
              </h2>
              <div className="flex flex-wrap items-start" style={{ gap: '44px 32px' }}>
                <Framed
                  title="The longest login and a long country"
                  caption="A login too wide for the centre square steps down by its width, here to 24px with a smaller avatar; the words take two lines. The tier under it is the world’s contributions list, not the country’s."
                  facts={longFacts}
                />
                <Framed
                  title="Words that do not fit at 44px"
                  caption="“in the world by contributions” is set at 36px."
                  facts={contributionsFacts}
                />
              </div>
            </section>
          </main>
        ),
      },
      {
        id: 'pictures-dark',
        title: 'The same pictures in dark, for a link that asks for it',
        path: `/profile/${strongProfile.login}`,
        signedOut: true,
        width: 1340,
        height: 1400,
        render: () => (
          <main className="mx-auto flex w-full flex-col gap-10 px-4 pt-8 pb-16" style={{ maxWidth: 1340 }}>
            <header className="flex flex-col gap-2">
              <h1 className="text-3xl font-bold tracking-tight" style={{ margin: 0 }}>
                A profile’s share picture, in dark
              </h1>
              <p className="text-sm text-muted-foreground" style={{ margin: 0, maxWidth: '95ch' }}>
                The same picture in the site’s dark colours, when the person picks Dark in Share. Links stay light
                unless they ask.
              </p>
            </header>
            <section className="flex flex-wrap items-start" style={{ gap: '44px 32px' }}>
              <Framed
                theme="dark"
                title="A world rank, with the next fact"
                caption="Every size and place is the light picture’s."
                facts={globalFacts}
              />
              <Framed theme="dark" title="A country rank" caption="The tier comes second." facts={countryFacts} />
              <Framed theme="dark" title="A tier" caption="No second line." facts={tierFacts} />
              <Framed theme="dark" title="The numbers card" caption="Three counts." facts={numbersThreeFacts} />
              <OnFeed color="#000000" name="On a black feed" facts={globalFacts} />
              <OnFeed color="#252728" name="On a grey feed" facts={globalFacts} />
            </section>
          </main>
        ),
      },
    ],
  },
  {
    id: 'profile-share-dialog',
    title: 'Share a profile',
    area: 'profile',
    route: '/profile/[login]',
    sources: [
      'components/profile-share/share-panel.tsx',
      'components/profile-share/share-profile-button.tsx',
      'components/profile-share/share-profile.tsx',
      'lib/profile-share/paths.ts',
    ],
    states: [
      {
        id: 'open',
        title: 'Open: the strongest fact leads, in light',
        path: `/profile/${strongProfile.login}`,
        signedOut: true,
        height: 940,
        render: () => <OpenShare />,
      },
      {
        id: 'chosen',
        title: 'Another lead and Dark chosen, every lead listed, the link copied, by the owner',
        path: `/profile/${strongProfile.login}`,
        height: 940,
        render: () => <OpenShare own expanded copied lead="country-lang:TypeScript" theme="dark" />,
      },
      {
        id: 'one-lead',
        title: 'Nothing to choose from: the numbers card alone',
        path: `/profile/${strongProfile.login}`,
        signedOut: true,
        height: 940,
        render: () => <OpenShare facts={{ ...numbersFacts, login: strongProfile.login }} />,
      },
      {
        id: 'phone',
        title: 'On a phone, with the system’s share sheet',
        path: `/profile/${strongProfile.login}`,
        signedOut: true,
        width: 390,
        height: 844,
        render: () => <OpenShare phone width={324} onShare={() => {}} />,
      },
    ],
  },
];

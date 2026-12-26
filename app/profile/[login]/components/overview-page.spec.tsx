import type { PropsWithChildren } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/workspace/issue/masked-issue.actions', () => ({
  lookAtIssue: vi.fn(),
  signInToSeeIssue: vi.fn(),
  skipMaskedIssue: vi.fn(),
}));

import {
  notReadProfile,
  type ProfileUser,
  rankedProfile,
  strongProfile,
  profileUser as user,
} from '../__fixtures__/overview';
import { OverviewPage } from './overview-page';

// The left column needs a signed-in session and route params; the cards are all this spec reads.
vi.mock('./layout-left-column', () => ({ LayoutLeftColumn: ({ children }: PropsWithChildren) => children }));
// The owner's box and the Skills block read the session in the browser; a signed-out visitor sees nothing of the box.
vi.mock('next-auth/react', () => ({ useSession: () => ({ data: null, status: 'unauthenticated' }) }));
// Read in the browser, so the page's own HTML has nothing of it: the mark shows where the overview puts it, and whose.
vi.mock('./profile-merged', () => ({ ProfileMerged: ({ login }: { login: string }) => <i data-merged={login} /> }));

// The first percentage line after the card's title, with React's text-node separators removed.
const contributionsRankLine = (rankGlobal: ProfileUser['rankGlobal']) =>
  renderToStaticMarkup(
    <OverviewPage shareCard={null} now={new Date('2026-11-24T00:00:00Z')} user={user(rankGlobal)} isGlobalContext />,
  )
    .replaceAll('<!-- -->', '')
    .split('Open source contributions')[1]
    ?.match(/(Top|Bottom) [\d.]+% of ranked profiles/)?.[0];

describe('OverviewPage', () => {
  it('rates the contributions card by the contributions rank, not the stars rank', () => {
    expect(contributionsRankLine({ s: 50, c: 200 })).toBe('Top 10% of ranked profiles');
  });

  it('prefers the provisional contributions rank, as the stars card does', () => {
    expect(contributionsRankLine({ s: 50, c: 200, cProvisional: 300 })).toBe('Top 15% of ranked profiles');
  });

  it('rates the own projects card by the provisional stars rank first', () => {
    const starsRankLine = (rankGlobal: ProfileUser['rankGlobal']) =>
      pageText({ user: user(rankGlobal), isGlobalContext: true }).match(
        /Own projects.*?((Top|Bottom) [\d.]+% of ranked profiles)/,
      )?.[1];

    expect(starsRankLine({ s: 400, sProvisional: 100 })).toBe('Top 10% of ranked profiles');
    expect(starsRankLine({ s: 400, sProvisional: -1 })).toBe('Top 40% of ranked profiles');
  });

  it.each([0, -1])(
    "rates the contributions card by the last run's rank when the provisional one is %i",
    (cProvisional) => {
      expect(contributionsRankLine({ s: 50, c: 200, cProvisional })).toBe('Top 10% of ranked profiles');
    },
  );

  it('never rounds a share down to 0%, at either end of the ranking', () => {
    expect(contributionsRankLine({ c: 1 })).toBe('Top 0.1% of ranked profiles');
    expect(contributionsRankLine({ c: 1999 })).toBe('Bottom 0.1% of ranked profiles');
    expect(contributionsRankLine({ c: 2000 })).toBe('Bottom 0.1% of ranked profiles');
    expect(contributionsRankLine({ c: 1500 })).toBe('Bottom 25% of ranked profiles');
  });
});

// The page as text, the way a reader of the HTML gets it: a space between elements, none inside a sentence.
const pageText = (props: Omit<Parameters<typeof OverviewPage>[0], 'now' | 'shareCard'>) =>
  renderToStaticMarkup(<OverviewPage shareCard={null} now={new Date('2026-11-24T00:00:00Z')} {...props} />)
    .replaceAll('<!-- -->', '')
    .replace(/<\/?(a|span|time)\b[^>]*>/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ');

describe('OverviewPage text', () => {
  const ranked = rankedProfile;

  it('labels each rank on the card with its ranking and scope, tiers or not', () => {
    const text = pageText({ user: ranked, isGlobalContext: true });

    expect(text).toContain('Stars Rank worldwide: #50');
    expect(text).toContain('Contributor Rank worldwide: #200');
    expect(text).toContain('Followers Rank worldwide: #7');
    expect(pageText({ user: ranked })).toContain('Stars Rank in Germany: #4');
  });

  it("puts the profile's merges with Contribute under the cards and above the repositories, in both scopes", () => {
    for (const isGlobalContext of [true, false]) {
      const html = renderToStaticMarkup(
        <OverviewPage
          shareCard={null}
          now={new Date('2026-11-24T00:00:00Z')}
          user={strongProfile}
          isGlobalContext={isGlobalContext}
        />,
      );
      const at = html.indexOf(`data-merged="${strongProfile.login}"`);
      expect(at).toBeGreaterThan(html.indexOf('data-testid="profile-summary"'));
      expect(at).toBeLessThan(html.indexOf('id="top-repositories"'));
    }
  });

  it('marks a provisional rank in the card label', () => {
    expect(pageText({ user: { ...ranked, rankGlobal: { sProvisional: 42 } }, isGlobalContext: true })).toContain(
      'Stars Rank worldwide (provisional): #42',
    );
  });

  it('shows the provisional rank first, with its change this month', () => {
    const moved = { s: 50, sM: 60, sProvisional: 42, c: 200, cProvisional: 0 };
    const text = pageText({ user: { ...ranked, rankGlobal: moved }, isGlobalContext: true });

    expect(text).toContain('Stars Rank worldwide (provisional): #42↑18 ');
    expect(text).toContain('Contributor Rank worldwide: #200 ');
  });

  it('shows no change this month for a profile the last run gave no place', () => {
    const text = pageText({ user: { ...ranked, rankGlobal: { sM: 60, sProvisional: 42 } }, isGlobalContext: true });

    expect(text).toContain('Stars Rank worldwide (provisional): #42 Stars');
  });

  it('names no scope on the country tab of a profile without a country', () => {
    const text = pageText({ user: { ...ranked, country: null, rankCountry: null } });

    expect(text).toContain('Stars Rank: N/A');
    expect(text).not.toContain('worldwide:');
    expect(text).not.toContain('Rank history');
  });

  it('sets the summary as muted small text right below the four cards, links in its color', () => {
    const markup = renderToStaticMarkup(
      <OverviewPage shareCard={null} now={new Date('2026-11-24T00:00:00Z')} user={ranked} isGlobalContext />,
    );
    const summary = markup.indexOf('data-testid="profile-summary"');
    const lastCard = markup.indexOf('Open source contributions');
    const repositories = markup.indexOf('>Repositories</h3>');

    expect(lastCard).toBeGreaterThan(-1);
    expect(repositories).toBeGreaterThan(-1);
    expect(summary).toBeGreaterThan(lastCard);
    expect(summary).toBeLessThan(repositories);
    expect(markup).toContain('<p class="text-sm text-muted-foreground" data-testid="profile-summary">');
    const linkClasses = [...markup.slice(summary, markup.indexOf('</p>', summary)).matchAll(/<a class="([^"]*)"/g)].map(
      ([, classes]) => classes.split(' '),
    );

    expect(linkClasses.length).toBeGreaterThan(0);
    for (const classes of linkClasses) {
      expect(classes).toEqual(expect.arrayContaining(['text-inherit', 'hover:text-foreground', 'underline']));
      expect(classes.filter((name) => name.includes('text-link'))).toEqual([]);
    }
  });

  it('summarizes the profile, citing the ranked counts it was given', () => {
    const text = pageText({
      user: ranked,
      extras: {
        rankedGlobal: { sUsers: 1000, cUsers: 0, fUsers: 0 },
        rankedCountry: { sUsers: 100, cUsers: 0, fUsers: 0 },
        complete: true,
      },
      isGlobalContext: true,
    });

    expect(text).toContain(
      '@contributor is ranked #50 of 1,000 developers worldwide by stars on their own repositories (120 stars) and #4 of 100 in Germany.',
    );
  });

  it('lists the rank history of the tab’s scope', () => {
    expect(pageText({ user: ranked, isGlobalContext: true })).toContain(
      'Ranks worldwide now and at the start of each month.',
    );
    expect(pageText({ user: ranked, isGlobalContext: true })).toContain('Oct 1, 2026 #60 (100 stars)');
    expect(pageText({ user: { ...ranked, rankCountry: { s: 4, snapshots: { '2026-10-01': { s: 5 } } } } })).toContain(
      'Ranks in Germany now and at the start of each month.',
    );
  });
});

describe('OverviewPage of a profile never read from GitHub', () => {
  const REPOSITORIES_LINE = 'Repositories appear once this profile is read from GitHub.';
  const text = (profile: ProfileUser) => pageText({ user: profile, isGlobalContext: true });

  it('says once that repositories appear once it is read, with no repositories section', () => {
    const markup = renderToStaticMarkup(
      <OverviewPage shareCard={null} now={new Date('2026-11-24T00:00:00Z')} user={notReadProfile} isGlobalContext />,
    );

    expect(text(notReadProfile).split(REPOSITORIES_LINE).length - 1).toBe(1);
    expect(markup).not.toContain('id="top-repositories"');
  });

  it.each([
    ['null', notReadProfile],
    ['missing', { ...notReadProfile, githubFetchedAt: undefined }],
  ])('says on each card what appears once it is read, never that the profile has none (date %s)', (_, profile) => {
    const page = text(profile);

    expect(page).toContain('Languages appear once this profile is read from GitHub.');
    expect(page).toContain(REPOSITORIES_LINE);
    expect(page).toContain('Contributions appear once this profile is read from GitHub.');
    expect(page).not.toContain('No public repositories.');
    expect(page).not.toContain('This profile has no public contributions.');
    expect(page).not.toContain('No languages to show yet.');
    expect(page).not.toContain('no public repos with code');
  });

  it('lists the repositories the API still returns, without the line', () => {
    const page = text({ ...strongProfile, githubFetchedAt: null });

    expect(page).toContain('Top 5 repositories');
    expect(page).toContain('All 142 repositories');
    expect(page).not.toContain(REPOSITORIES_LINE);
  });
});

describe('OverviewPage of a fetched profile', () => {
  it('lists its repositories as before', () => {
    const page = pageText({ user: strongProfile, isGlobalContext: true });

    expect(page).toContain('Top 5 repositories');
    expect(page).toContain('All 142 repositories');
    expect(page).not.toContain('appear once this profile is read from GitHub');
  });

  it('leaves the repositories section out and says it has none when it has none', () => {
    const empty = { ...notReadProfile, githubFetchedAt: '2026-10-26T06:00:00Z' };
    const markup = renderToStaticMarkup(
      <OverviewPage shareCard={null} now={new Date('2026-11-24T00:00:00Z')} user={empty} isGlobalContext />,
    );
    const page = pageText({ user: empty, isGlobalContext: true });

    expect(markup).not.toContain('id="top-repositories"');
    expect(page).toContain('No public repositories.');
    expect(page).toContain('This profile has no public contributions.');
    expect(page).toContain('No languages to show yet.');
    expect(page).not.toContain('appear once this profile is read from GitHub');
  });
});

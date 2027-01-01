import { print } from 'graphql';
import type { ComponentProps } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/learn/issues.actions', () => ({ setLearnIssuesEmailAction: vi.fn() }));

vi.mock('@/lib/workspace/issue/masked-issue.actions', () => ({
  lookAtIssue: vi.fn(),
  signInToSeeIssue: vi.fn(),
  skipMaskedIssue: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: vi.fn(), push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/my/settings',
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND');
  },
}));
vi.mock('@/lib/workspace/settings/key-settings.actions', () => ({}));
vi.mock('@/lib/workspace/start/start-page.actions', () => ({}));
vi.mock('@/lib/contribute/actions', () => ({}));
vi.mock('@/lib/workspace/issue/issue-actions', () => ({}));
vi.mock('@/lib/workspace/fair-use/fair-use.actions', () => ({}));
vi.mock('@/lib/auth/viewer', () => ({}));
vi.mock('@/lib/workspace/overview.data', () => ({ loadContribute: vi.fn() }));
vi.mock('@/lib/workspace/setup/setup.data', () => ({}));
vi.mock('@/lib/workspace/settings/settings.data', () => ({ loadContributeSet: vi.fn() }));
vi.mock('@/lib/contribute/contribute.data', () => ({ loadIssues: vi.fn() }));
vi.mock('@/lib/workspace/gate.data', () => ({}));
vi.mock('@/lib/learn/actions', () => ({}));
vi.mock('@/lib/build/settings.data', () => ({ loadBuildSettings: vi.fn(async () => null) }));
vi.mock('@/lib/learn/settings.data', () => ({}));
vi.mock('@/lib/newsletter/newsletter-row.data', () => ({ loadNewsletterRow: async () => null }));
vi.mock('@/lib/skills/skills.data', () => ({}));
vi.mock('@/lib/learn/settings.actions', () => ({}));
vi.mock('@/lib/learn/learn.data', () => ({}));

const { SettingsScreen } = await import('@/app/(workspace)/my/settings/components/settings-view');
const { SwitchSettingsScreen, WorkSettingsScreen } = await import(
  '@/app/(workspace)/my/settings/components/settings-pages'
);
const { SwitchReview } = await import('@/components/contribute/mode-switch');
const { IgnoredList, RulesContent } = await import('@/components/contribute/set-panels');
const { ContributeTabScreen } = await import('@/app/(workspace)/contribute/components/contribute-tab');
const { homeRead } = await import('@/lib/contribute/__fixtures__/wave-4-parts');
/** Contribute home, as Issues for you was: a hosted agent, nothing else read. */
const IssuesScreen = ({
  view,
  page,
  now,
  set,
}: Pick<ComponentProps<typeof ContributeTabScreen>, 'view' | 'page' | 'now' | 'set'>) => (
  <ContributeTabScreen
    view={view}
    agents={{ hosted: true, own: false }}
    home={homeRead()}
    page={page}
    set={set}
    activity={null}
    now={now}
  />
);
const { FeedbackForm } = await import('@/components/contribute/feedback-dialog');
const { Dialog } = await import('@/components/ui/dialog');
const { ContributeIssuesMaskedDocument } = await import('@/lib/workspace/graphql/issues.generated');
const { NOW, views } = await import('@/lib/workspace/__fixtures__/contribute-views');
const { fullReposSet, resolve, smallReposSet, stackSet } = await import('@/lib/workspace/__fixtures__/contribute-sets');

import type { ContributeIssue } from '@/lib/workspace/contribute.types';
import type { ContributeSetFieldsFragment } from '@/lib/workspace/graphql/set.generated';

const text = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replaceAll('&#x27;', "'")
    .replaceAll('&quot;', '"')
    .replaceAll('&amp;', '&')
    .replace(/\s+/g, ' ');

/** The list's page. */
const settings = (set?: ContributeSetFieldsFragment | null) =>
  renderToStaticMarkup(<WorkSettingsScreen now={NOW} set={set} preferences={views.active.contributor.preferences} />);
/** The Settings summary. */
const summary = (set?: ContributeSetFieldsFragment | null, setFailed = false) =>
  renderToStaticMarkup(<SettingsScreen view={views.active} set={set} setFailed={setFailed} />);
const noWrite = async () => null;

/** Whether the radio pill with this label is the checked one. */
const checked = (html: string, label: string) => new RegExp(`<input[^>]*checked=""[^>]*>${label}`).test(html);
const unchecked = (html: string, label: string) => new RegExp(`<input(?![^>]*checked="")[^>]*>${label}`).test(html);

/** The markup of the list row for one repo. */
const rowOf = (html: string, repo: string) => {
  const start = html.indexOf(`data-repo="${repo}"`);
  return start < 0 ? '' : html.slice(start, html.indexOf('</li>', start));
};

describe('Settings, what to work on', () => {
  it('shows the three modes on the work page, the current one filled, and the rest switching', () => {
    const html = settings(stackSet());
    const start = html.indexOf('aria-label="Where your issues come from"');
    const cards = html.slice(start, html.indexOf('</ul>', start));

    expect(cards).toMatch(/data-mode="STACK" data-current="true"><div aria-current="true"/);
    expect(cards).toContain('href="/my/settings/work/switch/repos"');
    expect(cards).toContain('aria-label="Switch to Support these repos"');
    expect(cards).toMatch(/<button[^>]*aria-label="Switch to All issues"/);
    for (const title of ['Support my stack', 'Support these repos', 'All issues']) expect(text(cards)).toContain(title);
    expect(text(cards)).toContain('Current');
    // The summary keeps one row, which opens the work page: no cards, no list.
    const row = summary(stackSet());
    expect(row).not.toContain('aria-label="Where your issues come from"');
    expect(row).not.toContain('data-list="SOURCES"');
    expect(text(row)).toContain('What you work on Support my stack · Rust Edit');
    expect(row).toContain('href="/my/settings/work"');
  });

  it('draws the list in place on the work page, with the filters and the ignored repos in rows and how we pick repos', () => {
    const html = settings(stackSet());
    const plain = text(html);

    // The list is on the page itself: no row that opens it.
    expect(html).not.toContain('data-list-row="STACK"');
    expect(html).toContain('data-list="SOURCES"');
    expect(plain).toContain('Languages Rust');
    expect(html).toContain('aria-label="Edit languages"');
    expect(plain).toContain('Ignored repos 3 repos never picked, in any mode');
    expect(html).toContain('aria-label="Manage ignored repos"');
    expect(plain).toContain('How we pick repos');
    expect(text(summary(smallReposSet()))).toContain('What you work on Support these repos ·');
    expect(text(summary(stackSet({ mode: 'ALL' })))).toContain('What you work on Rust');
  });

  it('opens the list on its own page, with the libraries and what happens when they have nothing ready', () => {
    const html = settings(stackSet());
    expect(html).toContain('href="/my/settings"');
    expect(html).toContain('data-list="SOURCES"');
    expect(html).toContain('data-targets="READY"');
    expect(html).toContain('data-fallback="THEN_ALL"');
    expect(text(html)).toContain('How we pick repos');
    expect(html).not.toContain('id="rules"');
  });

  it('says when what you work on did not load, and keeps the filters', () => {
    expect(text(settings(undefined))).not.toContain("didn't load");
    const failed = text(
      renderToStaticMarkup(
        <WorkSettingsScreen now={NOW} set={undefined} setFailed preferences={views.active.contributor.preferences} />,
      ),
    );
    // What only the person's own agent sets is said on the page with or without its lists.
    expect(failed).toContain('Set in your own agent');
    expect(failed).toContain('Say “gitranks”, then “settings”.');
    expect(failed).toContain("Your lists didn't load. Reload the page to try again");

    expect(failed).toContain('Languages Rust');
    const html = summary(undefined, true);
    expect(text(html)).toContain("Your lists didn't load. Reload the page to try again");
    // The rest of Settings is there as usual.
    expect(html).toContain('href="/my/settings/github"');
  });

  it("Stack: the sources by how they were added, the libraries they use, and what happens when they're empty", () => {
    const html = settings(stackSet());
    const plain = text(html);

    expect(plain).toContain("Your stack's sources");
    expect(html).toContain('data-count="3"');
    expect(plain).toContain('3 / 50 repos');
    // An empty list says its cap in words, never "0 / 50".
    const empty = text(settings(stackSet({ stack: { ...stackSet().stack, sources: [], count: 0 } })));
    expect(empty).toContain('Up to 50 repos');
    expect(empty).not.toContain('0 / 50');
    expect(html).toContain('data-group="@me"');
    expect(html).toContain('data-group="acme-corp"');
    expect(rowOf(html, 'octocat/site')).toContain('Reading');
    expect(rowOf(html, 'octocat/resize-detector')).toContain('Read');
    expect(plain).toContain('@me My repos added');

    expect(plain).toContain("Libraries we'll work on");
    expect(plain).toContain('412 packages in your sources → the 50 libraries most of them use');
    expect(plain).toContain('Updated 4 minutes ago');
    expect(plain).toContain('Refresh');
    expect(rowOf(html, 'facebook/react')).toContain('used by 12');
    expect(text(rowOf(html, 'facebook/react'))).toContain('react, react-dom, scheduler');
    expect(text(rowOf(html, 'nestjs/nest'))).toContain('@nestjs/core, @nestjs/common, @nestjs/config, +2');
    expect(text(rowOf(html, 'nestjs/nest'))).toContain('Reading');
    expect(plain).toContain('Show all 50');
    expect(plain).toContain("Didn't pass the rules · 2");
    expect(plain).toContain('No outside PR merged in 90 days');
    expect(plain).toContain('Language not supported yet · 2');
    expect(plain).toContain("38 packages have no GitHub repo linked, so we can't follow them.");

    expect(plain).toContain('When these libraries have nothing ready');
    expect(checked(html, 'Work on all issues meanwhile')).toBe(true);
    expect(unchecked(html, 'Wait for new issues')).toBe(true);
  });

  it('Stack: says while the libraries are worked out, and offers Try again when that failed', () => {
    const resolving = settings(
      stackSet({ stack: { ...stackSet().stack, resolve: resolve({ state: 'RESOLVING', endedAt: null }) } }),
    );
    expect(resolving).toContain('data-targets="RESOLVING"');
    expect(text(resolving)).toContain('Working out your libraries… started 5 minutes ago');
    expect(text(resolving)).not.toContain('Refresh');

    const failed = text(settings(stackSet({ stack: { ...stackSet().stack, resolve: resolve({ state: 'FAILED' }) } })));
    expect(failed).toContain("Couldn't update them: showing the last ones");
    expect(failed).toContain('Try again');

    const none = text(settings(stackSet({ stack: { sources: [], count: 0, fallback: 'THEN_ALL', resolve: null } })));
    expect(none).toContain("Add your repos above, and we'll work out the libraries they use.");
    expect(none).toContain('No repos yet.');
  });

  it('Repos: a full list with its meter, failed and greyed repos, and only these', () => {
    const html = settings(fullReposSet());
    const plain = text(html);

    expect(plain).toContain('Repos you support');
    expect(plain).toContain('50 / 50 repos');
    expect(html).toContain('aria-label="50 of 50 repos on the list"');
    expect(html).toContain('data-group="vercel"');
    expect(plain).toContain('vercel · 2 repos · added just now');
    expect(plain).toContain('nodejs · 49 repos · added Oct 26');
    expect(plain).toContain('Show 44 more');
    expect(plain).toContain('Single repos · 1 repo');

    const failed = text(rowOf(html, 'nodejs/undici'));
    expect(failed).toContain("Didn't pass: maintainers asked us not to send PRs");
    expect(failed).toContain('Suggest a change');
    expect(failed).not.toContain('Ignore');
    const greyed = rowOf(html, 'JetBrains/kotlin');
    expect(greyed).toContain('opacity-60');
    expect(text(greyed)).toContain('Language not supported yet · not counted');
    expect(text(greyed)).not.toContain('Ignore');

    expect(plain).toContain('When these repos have nothing ready');
    expect(checked(html, 'Wait for new issues')).toBe(true);
    expect(plain).toContain('Your agent works only on these repos');
    expect(plain).not.toContain("Libraries we'll work on");
  });

  it('All issues: no list to edit, and the way to pick another mode', () => {
    const html = settings(stackSet({ mode: 'ALL' }));
    const plain = text(html);

    expect(html).toMatch(/data-mode="ALL" data-current="true"/);
    expect(html).not.toContain('data-list=');
    expect(html).toContain('href="/my/settings"');
    expect(plain).not.toContain("Your stack's sources");
    expect(plain).not.toContain('have nothing ready');
  });

  it('explains both sets of rules in their dialog', () => {
    const plain = text(renderToStaticMarkup(<RulesContent />));

    expect(plain).toContain(
      'Repos from your stack: someone on the project committed or merged a PR in the last 90 days',
    );
    expect(plain).not.toContain('At least one PR from outside the team merged in 90 days');
    expect(plain).toContain('A dependency file GitHub can read');
    expect(plain).toContain('A commit in the last 12 months');
    // The lists' caps come from the set, never typed by hand; unknown, the line leaves them out.
    expect(plain).toContain('We check every repo for new issues every 12 hours.');
    expect(plain).not.toContain('50');
    const known = text(renderToStaticMarkup(<RulesContent limits={{ sources: 40, repos: 40 }} />));
    expect(known).toContain('Lists hold up to 40 repos each, and we check every repo for new issues every 12 hours.');
    const apart = text(renderToStaticMarkup(<RulesContent limits={{ sources: 30, repos: 60 }} />));
    expect(apart).toContain("Your stack's sources hold up to 30 repos, and the repos you support up to 60, and we");
  });

  it('counts an empty ignore list in words, never as a zero', () => {
    const html = renderToStaticMarkup(<IgnoredList set={stackSet({ ignore: [] })} write={noWrite} />);
    expect(text(html)).toContain('Up to ');
    expect(html).not.toMatch(/>0<\/span>/);
  });

  it('lists the ignored repos with Unignore, and turns Ignore off when the list is full', () => {
    const html = renderToStaticMarkup(<IgnoredList set={stackSet()} write={noWrite} />);
    expect(html).toContain('aria-label="Unignore eslint/eslint"');
    expect(text(html)).toContain('3 / 50');

    const ignore = Array.from({ length: 50 }, (_, index) => ({
      repositoryId: `I_${index}`,
      nameWithOwner: `old/repo-${index}`,
      at: '2026-10-20T09:00:00.000Z',
    }));
    expect(text(renderToStaticMarkup(<IgnoredList set={stackSet({ ignore })} write={noWrite} />))).toContain(
      'Your ignore list is full (50): unignore a repo first to ignore another.',
    );
    const full = settings(stackSet({ ignore }));
    expect(rowOf(full, 'facebook/react')).toMatch(/disabled=""[^>]*title="Your ignore list is full \(50\)/);
  });

  it('shows nothing about the modes when what the user works on is not there', () => {
    for (const set of [undefined, null]) {
      const html = summary(set);
      const plain = text(html);

      expect(html).not.toContain('aria-label="Where your issues come from"');
      expect(plain).not.toContain('How we pick repos');
      expect(plain).not.toContain('Ignored repos');
      expect(plain).toContain('What you work on Rust');
    }
  });
});

describe('switching what you work on', () => {
  it('starts on the list it moves to, step 1 of 3, with Cancel back to Settings', () => {
    const html = renderToStaticMarkup(<SwitchSettingsScreen set={smallReposSet()} target="STACK" now={NOW} />);
    const plain = text(html);

    expect(plain).toContain('Switch to Support my stack');
    expect(plain).toContain('Your current mode goes on until you switch.');
    expect(html).toMatch(/<li aria-current="step"[^>]*>.*?1<\/span>Your stack/);
    expect(plain).toContain('When nothing is ready');
    expect(plain).toContain('Review');
    expect(html).toContain('data-list="SOURCES"');
    expect(plain).toContain('3 / 50 repos');
    expect(plain).toContain('Next');
    expect(html).toContain('href="/my/settings"');
  });

  it('reviews the switch: from and to, the list, what happens when it is quiet, and what is kept', () => {
    const plain = text(renderToStaticMarkup(<SwitchReview set={smallReposSet()} target="STACK" onEdit={() => {}} />));

    expect(plain).toContain('Where issues come from Support these repos → Support my stack');
    expect(plain).toContain('Your stack 3 repos');
    expect(plain).toContain('When nothing is ready Work on all issues meanwhile');
    expect(plain).toContain('Kept Your repos list (12 repos) stays saved: switch back any time.');
  });

  it('asks for at least one repo before switching to an empty list', () => {
    const html = renderToStaticMarkup(<SwitchReview set={stackSet()} target="REPOS" onEdit={() => {}} />);

    expect(html).toContain('data-review-empty');
    expect(text(html)).toContain('Add at least one repo first');
    expect(text(html)).toContain('Add repos');
  });

  it('says what the agent does while a new stack is read, by what happens when it is quiet', () => {
    const fresh = (fallback: 'THEN_ALL' | 'SET_ONLY') =>
      text(
        renderToStaticMarkup(
          <SwitchReview
            set={smallReposSet({ stack: { ...stackSet().stack, fallback, resolve: null } })}
            target="STACK"
            onEdit={() => {}}
          />,
        ),
      );
    // Whatever happens when it is quiet: until a library is read, the agent works on all issues.
    expect(fresh('THEN_ALL')).toContain('Until one is read, your agent works on all issues.');
    expect(fresh('SET_ONLY')).toContain('Until one is read, your agent works on all issues.');
  });
});

const issue = (patch: Partial<ContributeIssue>): ContributeIssue => ({
  issueId: 'I_1',
  repositoryId: 'R_1',
  nameWithOwner: 'vitest-dev/vitest',
  number: 6512,
  url: 'https://github.com/vitest-dev/vitest/issues/6512',
  title: 'toMatchInlineSnapshot breaks on nested backticks',
  labels: [],
  language: 'JS_TS',
  kind: 'BUG',
  size: 'S',
  score: 0.9,
  rank: 1,
  why: 'Your stack: vitest · used by 9 of 14 repos',
  ...patch,
});

describe('Issues for you, by mode', () => {
  const render = (
    set: ContributeSetFieldsFragment | null | undefined,
    page: Parameters<typeof IssuesScreen>[0]['page'],
  ) => renderToStaticMarkup(<IssuesScreen view={views.active} page={page} now={NOW} set={set} />);
  const somePage = { items: [issue({})], next: null, total: 1, computedAt: '2026-10-28T07:00:00.000Z' };

  it("puts the list's issues first, and the other issues under a divider", () => {
    const html = render(stackSet(), {
      ...somePage,
      items: [
        issue({ tier: 0 }),
        issue({ issueId: 'I_2', tier: 0, rank: 2 }),
        issue({ issueId: 'I_3', tier: 1, rank: 3, why: 'Outside your stack · You write JavaScript' }),
      ],
    });
    const plain = text(html);

    expect(plain.indexOf('From your stack')).toBeLessThan(plain.indexOf('Other issues for you'));
    expect(plain).toContain('Shown below your stack\'s issues, because you chose "Work on all issues meanwhile"');
    expect(html.match(/data-other="true"/g)).toHaveLength(1);
    expect(plain).toContain('Why it was picked: Your stack: vitest · used by 9 of 14 repos');
  });

  it('says the list has nothing ready when only other issues are on the first page', () => {
    const plain = text(render(stackSet(), { ...somePage, items: [issue({ tier: 1 })] }));

    expect(plain).toContain('Your list has nothing ready: other issues for you');
    expect(plain).not.toContain('From your stack');
  });

  it('shows one list, as before, while the feed has no tiers', () => {
    const html = render(stackSet(), { ...somePage, items: [issue({}), issue({ issueId: 'I_2', rank: 2 })] });

    expect(html).not.toContain('data-divider');
    expect(html).not.toContain('data-other');
  });

  it('with only the list and nothing ready: why, and two ways on', () => {
    const empty = { items: [], next: null, total: 0, computedAt: '2026-10-28T07:00:00.000Z' };
    const html = render(smallReposSet(), empty);
    const plain = text(html);

    expect(html).toContain('data-empty="set-only"');
    expect(plain).toContain('Your 12 repos have no issues ready right now');
    expect(plain).toContain(
      'We check them for new issues every 12 hours. 3 repos are still being read for the first time.',
    );
    expect(plain).toContain('Work on all issues meanwhile');
    expect(html).toContain('href="/my/settings/work"');
    expect(plain).toContain('Add more repos');
    expect(plain).toContain('Language filter: Rust. 12 of them are in other languages.');

    // A list that goes on with all issues, or no list read: the feed's own empty states.
    expect(render(smallReposSet({ repos: { ...smallReposSet().repos, fallback: 'THEN_ALL' } }), empty)).not.toContain(
      'data-empty="set-only"',
    );
    expect(render(undefined, empty)).not.toContain('data-empty="set-only"');
  });
});

describe('the Issues page while the stack is worked out', () => {
  it('says the other issues stand in until a library is read, with no way to change it', async () => {
    const { OtherIssuesDivider } = await import('./issues-mode');
    const set = stackSet({ stack: { ...stackSet().stack, fallback: 'SET_ONLY', resolve: null } });
    const plain = text(renderToStaticMarkup(<OtherIssuesDivider set={set} none />));

    expect(plain).toContain('Your stack is being worked out: other issues for you');
    expect(plain).toContain('Shown until a library of your stack is read.');
    expect(plain).not.toContain('Change');
  });

  it('says the libraries are on their way, not that the list is empty', () => {
    const empty = { items: [], next: null, total: 0, computedAt: '2026-10-28T07:00:00.000Z' };
    const base = stackSet();
    for (const resolveState of [null, resolve({ state: 'RESOLVING', targets: [], endedAt: null })]) {
      const set = stackSet({ stack: { ...base.stack, fallback: 'SET_ONLY', resolve: resolveState } });
      const plain = text(renderToStaticMarkup(<IssuesScreen view={views.active} page={empty} now={NOW} set={set} />));

      expect(plain).toContain("We're working out the libraries your stack uses");
      expect(plain).toContain("We're reading the dependency files of your 3 repos.");
      expect(plain).toContain('Until then, your agent works on all issues');
      expect(plain).not.toContain('Work on all issues meanwhile');
      expect(plain).not.toContain('Your list is empty');
    }
  });

  it("reads each issue's tier with the feed itself", () => {
    const feed = print(ContributeIssuesMaskedDocument);
    expect(feed).toMatch(/items \{\s*\.\.\.ContributeFeedIssueFields\s/);
    expect(feed).toMatch(/fragment ContributeFeedIssueFields on ContributeIssue \{[^}]*\btier\b/);
  });

  it("reads each issue's page id with the feed, for named rows as for masked ones", () => {
    expect(print(ContributeIssuesMaskedDocument)).toMatch(
      /fragment ContributeFeedIssueFields on ContributeIssue \{[^}]*\bmaskId\b/,
    );
  });
});

describe('the feedback dialog', () => {
  const render = (open: Parameters<typeof FeedbackForm>[0]['open']) =>
    renderToStaticMarkup(
      <Dialog open>
        <FeedbackForm open={open} maxChars={2000} perDay={10} onClose={() => {}} />
      </Dialog>,
    );

  it('starts on its topic, and shows what is sent along', () => {
    const html = render({
      topic: 'GATES',
      context: { mode: 'STACK', repo: 'lodash/lodash', reasons: ['OUTSIDE_MERGES'] },
    });
    const plain = text(html);

    expect(checked(html, 'The rules')).toBe(true);
    expect(unchecked(html, 'Modes and lists')).toBe(true);
    expect(unchecked(html, 'Something else')).toBe(true);
    expect(html).not.toContain('disabled=""');
    expect(html).toContain('maxLength="2000"');
    expect(plain).toContain('Up to 2,000 characters.');
    expect(plain).toContain(
      "Sent along Mode: Support my stack · Repo: lodash/lodash · Didn't pass: No outside PR merged in 90 days",
    );
    expect(plain).toContain('Send');
  });

  it('says the source rules in their own words, and sends along nothing without a context', () => {
    expect(
      text(render({ topic: 'GATES', context: { repo: 'acme/app', reasons: ['PUSHED'] }, rules: 'source' })),
    ).toContain("Didn't pass: No commits in 12 months");
    expect(render({ topic: 'OTHER', context: {} })).not.toContain('data-feedback="context"');
  });
});

import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/contribute/maintainers.actions', () => ({
  signInAsMaintainer: vi.fn(),
  optOutMaintainerRepos: vi.fn(),
  optInMaintainerRepos: vi.fn(),
  sendPrReport: vi.fn(),
  sendPrHelped: vi.fn(),
  undoPrAction: vi.fn(),
}));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/my/pull-requests/driftwood-js/driftwood/871',
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock('@/lib/workspace/overview.data', () => ({ loadContribute: vi.fn() }));
vi.mock('@/lib/workspace/pull-request/attempt.data', () => ({ loadAttempt: vi.fn() }));

const { MaintainersScreen } = await import('./maintainers-view');
const { MaintainersFoot, PrStrip } = await import('./maintainers/foot');
const { MaintainerReposLoading, MaintainerReposPanel } = await import('./maintainers/your-repos');
const { OptOutResults } = await import('./maintainer-repos-form');
const { PrFeedbackScreen } = await import('./pr-feedback-view');
const { HelpedSent } = await import('./pr-feedback/helped-sent');
const { ReportSent } = await import('./pr-feedback/report-sent');

import type { MaintainerReposView } from '@/lib/contribute/maintainers.data';
import type { PrReportRead } from '@/lib/contribute/pr-feedback.data';
import {
  allLiveFacts,
  maintainerFacts,
  maintainerRepo,
  prCard,
  prReportSent,
  prViewer,
} from '@/lib/workspace/__fixtures__/maintainers';
import type {
  ContributeMaintainerFactsFieldsFragment,
  ContributeOptOutResultFieldsFragment,
  ContributePrViewerFieldsFragment,
} from '@/lib/workspace/graphql/maintainer.generated';

const text = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replaceAll('&#x27;', "'")
    .replaceAll('&amp;', '&')
    .replaceAll('&quot;', '"')
    .replace(/\s+/g, ' ')
    .replaceAll(' :', ':');

const repo = maintainerRepo;
const ORG_URL = 'https://github.com/settings/applications';
const TIMELINE = '/contribute/pr/driftwood-js/driftwood/912';

const REPOS = [
  repo({ repoId: 'R_1', optedOut: true, optedOutAt: '2026-10-28T09:00:00.000Z' }),
  repo({ repoId: 'R_2', nameWithOwner: 'driftwood-js/driftwood-devtools', permission: 'MAINTAIN', stars: 42 }),
  repo({ repoId: 'R_3', nameWithOwner: 'driftwood-js/old', isArchived: true, stars: 3 }),
];

const panel = (view: MaintainerReposView) =>
  renderToStaticMarkup(<MaintainerReposPanel view={view} orgAccessUrl={ORG_URL} />);
const page = (facts: ContributeMaintainerFactsFieldsFragment | null = maintainerFacts(), badgeRepo?: string) =>
  renderToStaticMarkup(<MaintainersScreen facts={facts} repos={null} badgeRepo={badgeRepo} />);

describe('the maintainers page', () => {
  it('leads with who we are not, then the sections in order, with a ruled "On this page"', () => {
    const html = text(page());

    expect(html).toContain('Not another AI pull-request bot');
    expect(html).toContain('The AI PRs you’re used to');
    expect(html).toContain('We built GitRanks Contribute and GitRanks Learn to be the opposite');
    expect(html).toContain('On this page 01 How it works ↓ 02 Checks and limits ↓ 03 Work with us ↓ 04 Opt out ↓ How');
    const order = [
      'How every PR is made',
      'A pull request made with GitRanks Learn',
      'Our own checks and limits come first',
      'Tell us how you’d like help',
      'Rather we stay away? One step, at once',
      'Want to talk to us?',
    ].map((heading) => html.indexOf(heading));
    expect(order.every((at, index) => at > 0 && (index === 0 || at > order[index - 1]))).toBe(true);
    expect(html).not.toMatch(/track record|pull requests opened|Tell us how a PR went|Questions, ideas/i);
  });

  it('tells what a Learn pull request adds, at #learn under the four steps, with the key that lets learners in', () => {
    const html = page();
    const part = html.split('id="learn"')[1].split('</section>')[0];

    expect(html.indexOf('id="learn"')).toBeGreaterThan(html.indexOf('id="how-it-works"'));
    expect(html.indexOf('id="learn"')).toBeLessThan(html.indexOf('id="checks"'));
    expect(text(part)).toContain(
      'The author answers questions first On what was wrong and why the fix works. Until they are answered, the pull request cannot be sent.',
    );
    expect(text(part)).toContain('You can read their answers');
    expect(text(part)).toContain(
      'GitRanks stays away from issues you keep for first-time contributors. If you want learners on them, add learn: welcome to your rules file ↓',
    );
    expect(part).toContain('href="#work-with-us"');
    expect(part).toContain('your rules file <span aria-hidden="true">↓</span>');
  });

  it('lists the learn key in the rules file’s keys, with what the API says it does, and never in the example', () => {
    const html = page();
    const keys = text(html.split('data-config-keys=""')[1].split('</dl>')[0]);

    expect(keys).toContain(
      'contribute: on | off off keeps GitRanks out of the repository, Contribute and Learn: no issue is picked, no pull request opened',
    );
    expect(keys).toContain(
      'learn: welcome | off welcome takes GitRanks Learn pull requests even where you keep issues or first contributions for first-time contributors. off keeps GitRanks Learn out, and Contribute stays',
    );
    expect(text(html.split('data-config-card')[1].split('</pre>')[0])).toContain(
      '# off keeps GitRanks out: Contribute and Learn contribute: on',
    );
    expect(text(html.split('data-config-card')[1].split('</pre>')[0])).not.toContain('learn:');
    // Every key live: the example shows the rules, still without learn.
    expect(text(page(allLiveFacts()).split('data-config-card')[1].split('</pre>')[0])).not.toContain('learn:');
  });

  it('takes every number from the facts, never its own', () => {
    const facts = maintainerFacts({
      missesMax: 3,
      silentDays: 21,
      outDays: 45,
    });
    const html = text(page(facts));

    expect(html).toContain('3 misses in 45 days pause your repo for 45 days, with no ask needed 0 replies');
    expect(html).toContain(
      'A miss is a PR with no answer for 21 days, or one closed as wrong, low quality or harshly. A merge cancels its own miss. During a pause your repo is out of the shared pool, and someone who picked it themselves may still send a PR.',
    );
    expect(html).not.toMatch(/\b60 days\b|\b90 days\b|\b4 in 30\b|in a row/);
  });

  it('says who opens the pull requests, how many reach a repo, and how to get none', () => {
    const html = text(page());

    expect(html).toContain(
      'Pull requests found with GitRanks Contribute are opened by the contributor’s own agent, from their own GitHub account, after they said yes. Each one says so in its description, unless your rules forbid it. We stop handing out a project’s issues once about 10 such pull requests were opened there in 30 days. To get none, use the link in any of them or the form on this page.',
    );
    expect(html).toContain('About 10 a month in your repo, then we stop handing out its issues');
    expect(html).toContain('~10 PRs a month');
    expect(html).not.toMatch(/at a time/);
  });

  it('leaves the numbers out while the API does not answer them', () => {
    const html = page(null);

    expect(html).not.toContain('data-limit');
    expect(html).not.toContain('data-miss');
    expect(text(html)).not.toContain('at a time in your repo');
    expect(text(html)).toContain('# .github/gitranks.yml contribute: off');
  });

  it('shows only the live keys in the example and the table, and never how many there are', () => {
    const today = page();
    const config = text(today.split('data-config-card')[1].split('data-slot="card"')[0]);

    expect(config).toContain('contribute: on');
    expect(config).not.toMatch(/autopilot|min_rank|max_open_prs|contact/);
    expect(config).not.toContain('Set the same rules after signing in');
    expect(text(today)).not.toContain('Good first issues stay with people');
    expect(text(today)).not.toContain('Stays under your line and file limits');
    expect(text(today)).not.toMatch(/\b\d+ keys\b/);

    const all = text(page(allLiveFacts()));
    expect(all).toContain('autopilot: off');
    expect(all).toContain('min_account_age_years: 6');
    expect(all).toContain('min_rank: master');
    expect(all).toContain('Lower our limits, keep autopilot out');
    // "Your repos" sets the same keys, once a key the page sets is live.
    expect(all).toContain('No access to the repo’s files? Set the same rules after signing in →');
    expect(all).toContain('Good first issues stay with people if you say so');
  });

  it('gives the badge’s Markdown exactly, for the visitor’s repo when a PR names it, and when priority applies', () => {
    const generic = text(page());
    expect(generic).toContain(
      '[![GitRanks Contribute](https://gitranks.com/badge/repo/your-org/your-repo/contribute.svg)](https://gitranks.com/contribute/maintainers?utm_source=badge&utm_medium=readme)',
    );
    expect(generic).toContain(
      'Priority applies to repos we can suggest: active, with enough stars, and open to outside PRs.',
    );
    expect(generic).toContain('Copy Markdown');

    expect(text(page(maintainerFacts(), 'driftwood-js/driftwood'))).toContain(
      'https://gitranks.com/badge/repo/driftwood-js/driftwood/contribute.svg',
    );
    const noBoost = page(maintainerFacts({ badgeBoost: null }));
    expect(noBoost).not.toContain('data-badge-priority');
    expect(text(noBoost)).not.toContain('come first in their feed');
  });

  it('names the PR a footer link came from, with "This PR helped" and "This PR did not help"', () => {
    const html = renderToStaticMarkup(<PrStrip card={prCard()} />);

    expect(text(html)).toContain('You came here from this pull request');
    expect(text(html)).toContain(
      'driftwood-js/driftwood#912 · opened Oct 27 by mira-dev · reviewed and submitted by mira-dev · agent: Claude (Opus)',
    );
    expect(text(html)).toContain('This PR helped This PR did not help');
    expect(html).toContain('href="/contribute/maintainers/report?from=6650a1b2c3d4e5f6a7b8c9d0&amp;kind=helped"');
    expect(html).toContain('href="/contribute/maintainers/report?from=6650a1b2c3d4e5f6a7b8c9d0"');
    expect(html).not.toContain('data-learn-line');
    expect(text(renderToStaticMarkup(<PrStrip card={prCard({ reviewed: false })} />))).toContain(
      'opened by mira-dev’s autopilot',
    );
    const shown = renderToStaticMarkup(<PrStrip card={prCard()} timelinePath={TIMELINE} />);
    expect(text(shown)).toContain('See how this PR was made →');
  });

  it('adds one line for a Learn PR: the author answered questions, their answers and what that means', () => {
    const learn = prCard({ learn: { slug: null } });
    const html = renderToStaticMarkup(<PrStrip card={learn} timelinePath={TIMELINE} />);
    const line = html.split('data-learn-line=""')[1].split('</div>')[0];

    expect(text(line)).toContain(
      'Made with GitRanks Learn: before sending it, mira-dev answered questions about the change. See their answers · What that means ↓',
    );
    expect(line).toContain(`href="${TIMELINE}"`);
    expect(line).toContain('href="#learn"');
    // The arrow is drawn, not read: the link's name is its words.
    expect(line).toContain('What that means <span aria-hidden="true">↓</span>');
    expect(text(html)).not.toContain('See how this PR was made');
    expect(text(html)).toContain('This PR helped This PR did not help');

    // No public page: the line stays, the link to the answers is not drawn.
    const hidden = text(renderToStaticMarkup(<PrStrip card={learn} />));
    expect(hidden).toContain('answered questions about the change. What that means ↓');
    expect(hidden).not.toContain('See their answers');
  });

  it('ends with one question about the PR the visitor came from, or the note alone', () => {
    const asked = renderToStaticMarkup(<MaintainersFoot card={prCard()} />);

    expect(text(asked)).toContain(
      'Did this pull request help? driftwood-js/driftwood#912 (opens in a new tab) · Keep scroll position when a nested layout re-renders Yes, it helped No, it did not',
    );
    expect(asked).toContain('href="/contribute/maintainers/report?from=6650a1b2c3d4e5f6a7b8c9d0&amp;kind=helped"');
    expect(asked).toContain('href="/contribute/maintainers/report?from=6650a1b2c3d4e5f6a7b8c9d0"');
    expect(text(asked)).toContain(
      'Want to talk to us about something else? Write to hello@gitranks.com . A person reads every message. We also write courses about some projects. To have one corrected or taken down, write to us.',
    );

    const note = renderToStaticMarkup(<MaintainersFoot card={null} />);
    expect(text(note)).toContain('Want to talk to us? Write to hello@gitranks.com . A person reads every message.');
    expect(note).not.toContain('/contribute/maintainers/report');
    // Both ends are headings, so heading navigation finds them.
    expect(note).toContain('Want to talk to us?</h2>');
    expect(asked).toContain('Did this pull request help?</h2>');
    // The report page's "Back to the page for maintainers" lands on the foot either way.
    expect(asked).toContain('id="feedback"');
    expect(note).toContain('id="feedback"');
    expect(text(page())).toContain('Want to talk to us?');
    expect(text(page())).not.toContain('Did this pull request help?');
  });

  it('asks a visitor without the page sign-in to sign in with GitHub, and says what the sign-in is used for', () => {
    const html = panel({ state: 'signed-out' });

    expect(text(html)).toContain('Or switch it off here');
    expect(text(html)).toContain('Sign in with GitHub');
    expect(html).toContain('name="returnTo" value="/contribute/maintainers"');
    expect(text(html)).toContain('no longer use it after an hour');
    expect(html).not.toContain('data-repo=');
  });

  it('signs in back to the page with the footer link it came from', () => {
    const html = renderToStaticMarkup(
      <MaintainerReposPanel
        view={{ state: 'signed-out' }}
        orgAccessUrl={ORG_URL}
        returnTo="/contribute/maintainers?from=6650a1b2c3d4e5f6a7b8c9d0"
      />,
    );

    expect(html).toContain('name="returnTo" value="/contribute/maintainers?from=6650a1b2c3d4e5f6a7b8c9d0"');
  });

  it('says it is reading the repos while GitHub answers', () => {
    const html = renderToStaticMarkup(<MaintainerReposLoading />);

    expect(html).toContain('aria-busy="true"');
    expect(text(html)).toContain('Reading your repos from GitHub');
  });

  it('says when the account maintains no public repo', () => {
    const html = panel({ state: 'listed', data: { login: 'octocat', repos: [], truncated: false } });

    expect(html).toContain('data-empty');
    expect(text(html)).toContain('Signed in on GitHub as octocat');
    expect(html).not.toContain('Opt out selected');
  });

  it('lists the repos with their stars, role in plain words, archive and opt-out, and the two changes', () => {
    const html = panel({ state: 'listed', data: { login: 'octocat', repos: REPOS, truncated: false } });
    const rows = html.split('data-repo=').slice(1).map(text);

    expect(rows).toHaveLength(3);
    expect(rows[0]).toContain('driftwood-js/driftwood');
    expect(rows[0]).toContain('Opted out since Oct 28, 2026');
    expect(rows[0]).toContain('Maintainer');
    expect(rows[0]).toContain('★ 12.3K');
    expect(rows[1]).toContain('Maintainer');
    expect(rows[2]).toContain('Archived');
    expect(text(html)).not.toMatch(/\b(Admin|Maintain|ADMIN|MAINTAIN)\b/);
    expect(text(html)).toContain('Opt out selected');
    expect(text(html)).toContain('Opt back in');
    expect(html).toContain(`href="${ORG_URL}"`);
    expect(text(html)).toContain('If it restricts third-party apps, GitHub may hide your role from us');
  });

  it('lists the blocked contributors and stopped PRs under their repo, each with Undo', () => {
    const listed = repo({
      repoId: 'R_1',
      blockedContributors: [{ login: 'mira-dev', since: '2026-10-28T11:04:00Z', by: 'sam-w', feedbackId: 'F_1' }],
      stoppedPrs: [{ number: 912, since: '2026-10-28T11:04:00Z', by: 'sam-w', feedbackId: 'F_1' }],
    });
    const html = panel({ state: 'listed', data: { login: 'sam-w', repos: [listed, REPOS[1]], truncated: false } });
    const actions = html.split('data-repo-actions=');

    expect(actions).toHaveLength(2);
    expect(text(actions[1])).toContain('Blocked contributors mira-dev · since Oct 28, 2026 · by sam-w Undo');
    expect(text(actions[1])).toContain('Stopped PRs #912 · since Oct 28, 2026 · by sam-w Undo');
    expect(actions[1]).toContain('href="https://github.com/driftwood-js/driftwood/pull/912"');
  });

  it('says when only the most-starred repos are listed', () => {
    const html = panel({ state: 'listed', data: { login: 'octocat', repos: REPOS, truncated: true } });

    expect(html).toContain('data-truncated');
    expect(text(html)).toContain('Showing your 3 most-starred repos.');
  });

  it.each([
    ['SIGNED_OUT', 'GitHub did not accept your sign-in. Sign in again', 'Sign in again'],
    ['GITHUB_UNAVAILABLE', 'GitHub did not answer. Try again in a minute.', 'Try again'],
    ['FAILED', 'Something went wrong. Try again in a minute.', 'Try again'],
    ['NOT_AVAILABLE_YET', 'not available yet', null],
  ] as const)('tells %s in plain words, with the way on', (error, message, next) => {
    const html = panel({ state: 'failed', error });

    expect(html).toContain(`data-error="${error}"`);
    expect(text(html)).toContain(message);
    if (next === 'Sign in again') expect(text(html)).toContain('Sign in again');
    if (next === 'Try again') expect(html).toContain('href="/contribute/maintainers#opt-out"');
    if (!next) {
      expect(html).not.toContain('href="/contribute/maintainers#opt-out"');
      expect(html).not.toContain('type="submit"');
    }
  });

  it('says nothing about who may use Contribute, or which repos it reads', () => {
    for (const html of [
      renderToStaticMarkup(<MaintainersScreen facts={maintainerFacts()} repos={panel({ state: 'signed-out' })} />),
      panel({ state: 'listed', data: { login: 'octocat', repos: REPOS, truncated: false } }),
    ]) {
      expect(text(html).toLowerCase()).not.toMatch(/preview|in our pool|not in the pool|waitlist/);
    }
  });
});

describe('the results of a change', () => {
  const results: ContributeOptOutResultFieldsFragment[] = [
    {
      repoId: 'R_1',
      nameWithOwner: 'driftwood-js/driftwood',
      optedOut: true,
      optedOutAt: '2026-10-29T10:00:00Z',
      reason: null,
    },
    { repoId: 'R_2', nameWithOwner: 'driftwood-js/fork', optedOut: false, optedOutAt: null, reason: 'NOT_MAINTAINER' },
    { repoId: 'R_9', nameWithOwner: null, optedOut: false, optedOutAt: null, reason: 'UNKNOWN_REPO' },
  ];

  it('tells each repo asked, refusals in plain words', () => {
    const html = renderToStaticMarkup(<OptOutResults change="out" results={results} repos={REPOS} />);
    const rows = html.split('data-result=').slice(1).map(text);

    expect(text(html)).toContain('Opted out: 1 of 3');
    expect(rows[0]).toContain('Opted out. No issue of it is picked');
    expect(rows[1]).toContain('GitHub says your account does not administer or maintain it');
    expect(rows[2]).toContain('GitHub does not show this repo to your account');
  });
});

describe('the report pages', () => {
  const FROM = { from: prCard().attemptId };
  const screen = (read: PrReportRead | null, flow: 'report' | 'helped' = 'report', target: object | null = FROM) =>
    renderToStaticMarkup(<PrFeedbackScreen target={target as never} flow={flow} read={read} orgAccessUrl={ORG_URL} />);
  const found = (viewer: Partial<ContributePrViewerFieldsFragment> = {}, flow: 'report' | 'helped' = 'report') =>
    screen({ state: 'found', card: prCard(), viewer: prViewer(viewer) }, flow);

  it('asks for the sign-in first, coming back to the same PR and flow', () => {
    const html = screen({ state: 'signed-out', card: prCard() }, 'helped');

    expect(text(html)).toContain('Thanks for taking a look. Let’s sign you in first');
    expect(text(html)).toContain('Keep scroll position when a nested layout re-renders');
    expect(html).toContain(
      'name="returnTo" value="/contribute/maintainers/report?from=6650a1b2c3d4e5f6a7b8c9d0&amp;kind=helped"',
    );
    expect(text(html)).toContain('Admin or maintain You report, and can stop our work at once.');
  });

  it('signs in for a PR named by its link too, without a card yet', () => {
    const pr = { pr: { nameWithOwner: 'driftwood-js/driftwood', number: 912 } };
    const html = screen({ state: 'signed-out', card: null }, 'report', pr);

    expect(text(html)).toContain('driftwood-js/driftwood#912');
    expect(html).toContain('value="/contribute/maintainers/report?pr=driftwood-js%2Fdriftwood%23912"');
  });

  it('gives a maintainer the actions, confirmed with GitHub, and the reply address prefilled', () => {
    const html = found();

    expect(text(html)).toContain('✓ Maintainer of driftwood-js/driftwood · confirmed with GitHub');
    expect(html).not.toContain('data-role-alert');
    expect(html.match(/data-check-card=/g)).toHaveLength(3);
    expect(html).not.toContain('opacity-55');
    expect(text(html)).toContain('No more GitRanks PRs from mira-dev here');
    expect(html).toContain('value="sam@driftwood.dev"');
    expect(text(html)).toContain('Undo any of them later under Your repos');
  });

  it.each([
    ['COLLABORATOR', true, 'collaborator', 'You can report, but not stop work here'],
    ['USER', true, 'user', 'We can’t confirm you maintain driftwood-js/driftwood'],
    ['USER', false, 'unconfirmed', 'We couldn’t confirm your role in driftwood-js/driftwood'],
  ] as const)(
    'tells a %s (confirmed: %s) why nothing applies by itself, the actions off',
    (role, roleConfirmed, alert, title) => {
      const html = found({ role, roleConfirmed, login: roleConfirmed ? 'ana-k' : null });

      expect(html).toContain(`data-role-alert="${alert}"`);
      expect(text(html)).toContain(title);
      expect(text(html)).toContain('Only admins and maintainers of driftwood-js/driftwood can do this');
      expect(html.match(/opacity-55/g)).toHaveLength(3);
      expect(text(html)).toContain('Send report');
      expect(text(html)).not.toContain('Send report and apply');
      expect(text(html)).not.toMatch(/\b(ADMIN|MAINTAIN|WRITE|TRIAGE|READ)\b/);
    },
  );

  it('adds the org hint where an org may hide the role', () => {
    const html = found({ role: 'USER', restrictedOrg: 'driftwood-js' });

    expect(text(html)).toContain('If driftwood-js restricts third-party apps, GitHub may hide your role from us');
    expect(html).toContain(`href="${ORG_URL}"`);
  });

  it('sends the PR’s own contributor to their page instead of a form', () => {
    const html = screen({ state: 'found', card: prCard({ isAuthor: true }), viewer: prViewer() });

    expect(text(html)).toContain('This is your own pull request');
    expect(html).toContain('href="/my/pull-requests/by-attempt/6650a1b2c3d4e5f6a7b8c9d0"');
    expect(html).not.toContain('<form');
  });

  it.each([
    ['GITHUB_UNAVAILABLE', 'Try again'],
    ['FAILED', 'Try again'],
    ['NOT_OURS', 'Back to the page for maintainers'],
    ['SIGNED_OUT', 'Sign in again'],
  ] as const)('tells %s, with the way on', (error, next) => {
    const html = screen({ state: 'failed', error, card: null });

    expect(html).toContain(`data-error="${error}"`);
    expect(text(html)).toContain(next);
    if (error === 'NOT_OURS') expect(text(html)).toContain("We didn't open this PR");
  });

  it('says a link that names no PR, and where a note starts now', () => {
    const html = screen(null, 'report', null);

    expect(text(html)).toContain('This link doesn’t name a pull request');
    expect(text(html)).toContain(
      'A note starts from the pull request itself: use the link in the footer GitRanks adds to it. With no pull request, write to us at hello@gitranks.com .',
    );
    expect(html).toContain('href="mailto:hello@gitranks.com"');
    expect(text(html)).not.toMatch(/Paste the PR|Report this PR/);
  });

  it('says where a word goes in "This PR helped": a maintainer’s to the author, a user’s to us', () => {
    const maintainer = found({}, 'helped');
    expect(text(maintainer)).toContain('Glad it helped. What worked?');
    expect(text(maintainer)).toContain('We pass it on to mira-dev on GitRanks, with your login.');
    expect(text(maintainer)).toContain('You may quote this on gitranks.com');

    const user = found({ role: 'USER', login: 'ana-k' }, 'helped');
    expect(user).toContain('data-word-shown="no"');
    expect(user).not.toContain('data-role-alert');
    expect(found({ role: 'USER', roleConfirmed: false, login: null }, 'helped')).toContain(
      'data-role-alert="unconfirmed"',
    );
  });

  it('lists what a report applied with Undo, and what happens next', () => {
    const html = text(
      renderToStaticMarkup(
        <ReportSent card={prCard()} result={prReportSent()} requested={['STOP_PR']} replyTo="sam@driftwood.dev" />,
      ),
    );

    expect(html).toContain('Thanks. It’s with us, and your choices already apply');
    expect(html).toContain('GitRanks work on #912 stopped: no more agent commits or replies there. Undo');
    expect(html).toContain('Report R-0042');
    expect(html).toContain('We write to sam@driftwood.dev');
    expect(html).toContain('Rules for driftwood-js/driftwood');

    const plain = text(
      renderToStaticMarkup(
        <ReportSent card={prCard()} result={prReportSent({ actions: [], role: 'USER' })} replyTo={null} />,
      ),
    );
    expect(plain).toContain('Thanks. It’s with us');
    expect(plain).not.toContain('Done at once');
    expect(plain).not.toContain('We write to');
    expect(plain).not.toContain('Rules for');
  });

  it('says plainly when GitHub no longer confirmed the maintainer at the send, and nothing applied', () => {
    const html = renderToStaticMarkup(
      <ReportSent
        card={prCard()}
        result={prReportSent({ actions: [], role: 'COLLABORATOR' })}
        requested={['STOP_PR', 'REPO_OFF']}
        replyTo={null}
      />,
    );

    expect(html).toContain('data-dropped');
    expect(text(html)).toContain(
      'GitHub no longer confirms you maintain driftwood-js/driftwood, so nothing was applied; your report is with us.',
    );
    expect(html).not.toContain('data-applied');
    expect(text(html)).not.toContain('Rules for');
    expect(html).toContain('tabindex="-1"');
  });

  it('says a helped note is on the author’s page', () => {
    const html = renderToStaticMarkup(<HelpedSent card={prCard()} />);

    expect(text(html)).toContain('Noted. mira-dev will see it');
    expect(html).toContain('href="/contribute/maintainers?from=6650a1b2c3d4e5f6a7b8c9d0#work-with-us"');
  });
});

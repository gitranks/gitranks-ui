import type { Screen } from '../registry';
import { ContributeBadgePreview } from '@/components/contribute/screens/contribute-badge-preview';
import { MaintainersFoot, PrStrip } from '@/components/contribute/screens/maintainers/foot';
import { MaintainerReposPanel } from '@/components/contribute/screens/maintainers/your-repos';
import { MaintainersScreen } from '@/components/contribute/screens/maintainers-view';
import { HelpedSent } from '@/components/contribute/screens/pr-feedback/helped-sent';
import { ReportSent } from '@/components/contribute/screens/pr-feedback/report-sent';
import { PrFeedbackScreen } from '@/components/contribute/screens/pr-feedback-view';
import { MorePages } from '@/components/contribute/screens/public-pages';
import { Header } from '@/components/layout/header/header';
import { HeaderLine } from '@/components/workspace/shell/header-line';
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
import { maintainerConfig, maintainerRules } from '@/lib/workspace/__fixtures__/repo-rules';
import type {
  ContributeMaintainerFactsFieldsFragment,
  ContributePrCardFieldsFragment,
} from '@/lib/workspace/graphql/maintainer.generated';
import { prTimelinePath } from '@/lib/workspace/pr-timeline/pr-timeline-path';
import type { PrFeedbackFlow } from '@/lib/workspace/pull-request/pr-feedback';

const ORG_ACCESS_URL = 'https://github.com/settings/applications';

/** A Learn pull request's footer link: its card, and its public page ("See their answers"). */
const learnPrCard = () => prCard({ learn: { slug: null } });

/**
 * The page for maintainers: open to everyone, the site header with no tabs, the visitor's repos in "Opt out". `from`:
 * the PR a footer link came from, on top and in the question at the foot.
 */
const maintainersPage = (
  view: MaintainerReposView,
  {
    shown = false,
    from = null,
    facts = maintainerFacts(),
  }: {
    shown?: boolean;
    from?: ContributePrCardFieldsFragment | null;
    facts?: ContributeMaintainerFactsFieldsFragment;
  } = {},
) => (
  <>
    <Header section="contribute" />
    <HeaderLine />
    <MaintainersScreen
      facts={facts}
      strip={from ? <PrStrip card={from} timelinePath={from.learn ? prTimelinePath(from) : null} /> : null}
      badge={<ContributeBadgePreview />}
      badgeRepo={from ? from.nameWithOwner : undefined}
      foot={<MaintainersFoot card={from} />}
      repos={<MaintainerReposPanel view={view} orgAccessUrl={ORG_ACCESS_URL} facts={facts} />}
      more={shown ? <MorePages current="maintainers" /> : null}
    />
  </>
);

/** A report page, as its route draws it: under the site header, no tabs. */
const reportPage = (read: PrReportRead, flow: PrFeedbackFlow = 'report', initial = {}) => (
  <>
    <Header section="contribute" />
    <HeaderLine />
    <PrFeedbackScreen
      target={{ from: prCard().attemptId }}
      flow={flow}
      read={read}
      orgAccessUrl={ORG_ACCESS_URL}
      initial={initial}
    />
  </>
);

/** What a report page shows once it is sent: the form's own next state. */
const sentPage = (flow: PrFeedbackFlow) => (
  <>
    <Header section="contribute" />
    <HeaderLine />
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 pt-8 pb-16">
      <span className="text-xs font-semibold tracking-[0.08em] text-primary uppercase">
        {flow === 'helped' ? 'This PR helped' : 'Report a pull request'}
      </span>
      {flow === 'helped' ? (
        <HelpedSent card={prCard()} />
      ) : (
        <ReportSent card={prCard()} result={prReportSent()} requested={['STOP_PR']} replyTo="sam@driftwood.dev" />
      )}
    </main>
  </>
);

const REPORT_FILLED = {
  reasons: ['IGNORES_CONTRIBUTING' as const],
  details: 'It changed our lockfile and the generated docs, which CONTRIBUTING asks not to touch.',
  actions: ['STOP_PR' as const],
};
const found = (viewer = prViewer()): PrReportRead => ({ state: 'found', card: prCard(), viewer });

export const CONTRIBUTE_MAINTAINERS_SCREEN: Screen = {
  id: 'contribute-maintainers',
  title: 'For maintainers',
  area: 'contribute',
  route: '/contribute/maintainers',
  sources: [
    'app/(public)/contribute/maintainers/page.tsx',
    'components/contribute/screens/maintainers-view.tsx',
    'components/contribute/screens/maintainers/',
    'components/contribute/screens/maintainer-repos-form.tsx',
    'components/contribute/screens/maintainer-repo-settings.tsx',
  ],
  states: [
    {
      id: 'signed-out-shown',
      title: 'Signed out, once Contribute is open',
      path: '/contribute/maintainers',
      signedOut: true,
      height: 1300,
      render: () => maintainersPage({ state: 'signed-out' }, { shown: true }),
    },
    {
      id: 'signed-in',
      title: 'Signed in: the repos you maintain',
      path: '/contribute/maintainers',
      height: 1500,
      render: () =>
        maintainersPage({
          state: 'listed',
          data: {
            login: 'octocat',
            truncated: false,
            repos: [
              maintainerRepo({
                repoId: 'R_1',
                blockedContributors: [
                  { login: 'mira-dev', since: '2026-10-27T19:04:00.000Z', by: 'sam-w', feedbackId: 'F_1' },
                ],
                stoppedPrs: [{ number: 912, since: '2026-10-27T19:04:00.000Z', by: 'sam-w', feedbackId: 'F_1' }],
              }),
              maintainerRepo({
                repoId: 'R_2',
                nameWithOwner: 'driftwood-js/driftwood-devtools',
                permission: 'MAINTAIN',
                stars: 42,
                optedOut: true,
                optedOutAt: '2026-10-20T09:00:00.000Z',
              }),
            ],
          },
        }),
    },
    {
      id: 'signed-in-rules',
      title: 'Your repos: what we read and the settings, one key set in the file',
      path: '/contribute/maintainers',
      height: 5200,
      render: () =>
        maintainersPage(
          {
            state: 'listed',
            data: {
              login: 'octocat',
              truncated: false,
              repos: [
                maintainerRepo({ repoId: 'R_1', config: maintainerConfig(), rules: maintainerRules() }),
                maintainerRepo({
                  repoId: 'R_2',
                  nameWithOwner: 'driftwood-js/driftwood-devtools',
                  permission: 'MAINTAIN',
                  stars: 42,
                  optedOut: true,
                  optedOutAt: '2026-10-20T09:00:00.000Z',
                  config: maintainerConfig().map((value) => ({
                    ...value,
                    value: null,
                    source: null,
                    setBy: null,
                    ignoredRaw: null,
                  })),
                  rules: { manualOnly: false, lines: [] },
                }),
              ],
            },
          },
          { facts: allLiveFacts() },
        ),
    },
    {
      id: 'from-pr',
      title: 'Arriving from a PR footer',
      path: '/contribute/maintainers?from=6650a1b2c3d4e5f6a7b8c9d0',
      signedOut: true,
      height: 3700,
      render: () => maintainersPage({ state: 'signed-out' }, { shown: true, from: prCard() }),
    },
    {
      id: 'from-learn-pr',
      title: 'Arriving from a Learn PR footer: the line about Learn, and its part under the steps',
      path: '/contribute/maintainers?from=6650a1b2c3d4e5f6a7b8c9d0',
      signedOut: true,
      height: 3800,
      render: () => maintainersPage({ state: 'signed-out' }, { shown: true, from: learnPrCard() }),
    },
    {
      id: 'from-learn-pr-phone',
      title: 'Phone, from a Learn PR footer',
      path: '/contribute/maintainers?from=6650a1b2c3d4e5f6a7b8c9d0',
      signedOut: true,
      width: 390,
      height: 7800,
      render: () => maintainersPage({ state: 'signed-out' }, { shown: true, from: learnPrCard() }),
    },
    {
      id: 'phone',
      title: 'Phone',
      path: '/contribute/maintainers',
      signedOut: true,
      width: 390,
      height: 7000,
      render: () => maintainersPage({ state: 'signed-out' }, { shown: true }),
    },
  ],
};

export const CONTRIBUTE_REPORT_SCREEN: Screen = {
  id: 'contribute-maintainers-report',
  title: 'Report a PR, or say it helped',
  area: 'contribute',
  route: '/contribute/maintainers/report',
  sources: [
    'app/(public)/contribute/maintainers/report/page.tsx',
    'components/contribute/screens/pr-feedback-view.tsx',
    'components/contribute/screens/pr-feedback/',
    'lib/workspace/pull-request/pr-feedback.ts',
  ],
  states: [
    {
      id: 'sign-in',
      title: 'Signed out: sign in first',
      path: '/contribute/maintainers/report?from=6650a1b2c3d4e5f6a7b8c9d0',
      signedOut: true,
      height: 900,
      render: () => reportPage({ state: 'signed-out', card: prCard() }),
    },
    {
      id: 'maintainer',
      title: 'A maintainer: the actions apply at once',
      path: '/contribute/maintainers/report?from=6650a1b2c3d4e5f6a7b8c9d0',
      height: 1300,
      render: () => reportPage(found(), 'report', REPORT_FILLED),
    },
    {
      id: 'collaborator',
      title: 'A collaborator: reports only',
      path: '/contribute/maintainers/report?from=6650a1b2c3d4e5f6a7b8c9d0',
      height: 1400,
      render: () => reportPage(found(prViewer({ role: 'COLLABORATOR', login: 'lee-c' })), 'report', REPORT_FILLED),
    },
    {
      id: 'user',
      title: 'Anyone else signed in, in an org that may hide roles',
      path: '/contribute/maintainers/report?from=6650a1b2c3d4e5f6a7b8c9d0',
      height: 1450,
      render: () =>
        reportPage(
          found(prViewer({ role: 'USER', login: 'ana-k', restrictedOrg: 'driftwood-js', replyTo: 'ana@example.org' })),
          'report',
          REPORT_FILLED,
        ),
    },
    {
      id: 'unconfirmed',
      title: 'GitHub did not answer: the role is not confirmed',
      path: '/contribute/maintainers/report?from=6650a1b2c3d4e5f6a7b8c9d0',
      height: 1400,
      render: () =>
        reportPage(found(prViewer({ role: 'USER', roleConfirmed: false, login: null, replyTo: null })), 'report'),
    },
    {
      id: 'own-pr',
      title: 'The PR’s own contributor',
      path: '/contribute/maintainers/report?from=6650a1b2c3d4e5f6a7b8c9d0',
      height: 700,
      render: () =>
        reportPage({ state: 'found', card: prCard({ isAuthor: true }), viewer: prViewer({ login: 'mira-dev' }) }),
    },
    {
      id: 'github-down',
      title: 'GitHub did not answer: try again',
      path: '/contribute/maintainers/report?from=6650a1b2c3d4e5f6a7b8c9d0',
      height: 700,
      render: () => reportPage({ state: 'failed', error: 'GITHUB_UNAVAILABLE', card: prCard() }),
    },
    {
      id: 'not-ours',
      title: 'Not one of our PRs',
      path: '/contribute/maintainers/report?pr=driftwood-js%2Fdriftwood%23913',
      height: 700,
      render: () => reportPage({ state: 'failed', error: 'NOT_OURS', card: null }),
    },
    {
      id: 'report-sent',
      title: 'Report sent: one action applied',
      path: '/contribute/maintainers/report?from=6650a1b2c3d4e5f6a7b8c9d0',
      height: 950,
      render: () => sentPage('report'),
    },
    {
      id: 'helped',
      title: 'This PR helped',
      path: '/contribute/maintainers/report?from=6650a1b2c3d4e5f6a7b8c9d0&kind=helped',
      height: 1100,
      render: () =>
        reportPage(found(), 'helped', {
          likes: ['SOLVED_WELL', 'SMALL_AND_CLEAR'],
          word: 'Clean fix, and thanks for the test. More like this welcome.',
        }),
    },
    {
      id: 'helped-sent',
      title: 'This PR helped: sent',
      path: '/contribute/maintainers/report?from=6650a1b2c3d4e5f6a7b8c9d0&kind=helped',
      height: 900,
      render: () => sentPage('helped'),
    },
    {
      id: 'helped-phone',
      title: 'This PR helped, on a phone',
      path: '/contribute/maintainers/report?from=6650a1b2c3d4e5f6a7b8c9d0&kind=helped',
      width: 390,
      height: 1500,
      render: () => reportPage(found(), 'helped', { likes: ['SOLVED_WELL'] }),
    },
  ],
};

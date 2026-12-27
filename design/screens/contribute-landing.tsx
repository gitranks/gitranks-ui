import type { Screen } from '../registry';
import { publicPage } from './contribute-frames';
import { Landing } from '@/components/contribute/screens/landing';
import { LandingHead } from '@/components/contribute/screens/landing-parts/head';
import { proofMerged, proofOpenOnly } from '@/lib/contribute/__fixtures__/wave-4-parts';
import type { AgentPageStatsFieldsFragment } from '@/lib/contribute/graphql/agent-page.generated';
import { landingProofOf } from '@/lib/contribute/landing-proof';
import { GETTING_IN_PATHS } from '@/lib/workspace/paths';

/** The landing's button for a visitor: the flow's first step. */
const VISITOR = { href: GETTING_IN_PATHS.contributeStart, signedIn: false };
const LANDING_STATS: AgentPageStatsFieldsFragment = {
  readyIssues: 2792,
  repos: 1291,
  languages: [],
  checkedAt: '2026-10-28T12:05:00Z',
};
/** The landing's live reads, as on a day with three merged pull requests that have a public page. */
const LANDING_LIVE = { stats: LANDING_STATS, proof: landingProofOf(proofMerged), ledgerOpen: true };
/** The top of the landing when there is less to show: what the newest pull requests read gives. */
const LESS_TO_SHOW = [
  { title: 'One or two merged: the card, and no "Merged through GitRanks"', read: proofMerged.slice(0, 2) },
  { title: 'None merged yet: the newest open one', read: proofOpenOnly },
  { title: 'None at all, or the read failed: the words take the full width', read: [] },
];

export const CONTRIBUTE_LANDING_SCREEN: Screen = {
  id: 'contribute-landing',
  title: 'Landing',
  area: 'contribute',
  route: '/contribute',
  sources: [
    'components/contribute/screens/landing.tsx',
    'components/contribute/screens/landing-parts/head.tsx',
    'components/contribute/screens/landing-parts/proof-card.tsx',
    'components/contribute/screens/landing-parts/proof-rows.tsx',
    'components/contribute/screens/landing-parts/hosted.tsx',
    'components/contribute/plugin-chooser.tsx',
    'components/contribute/plugin-steps.tsx',
    'components/contribute/screens/landing-parts/steps.tsx',
    'components/contribute/screens/landing-parts/defaults.tsx',
    'components/contribute/screens/landing-parts/pr-footer.tsx',
    'components/contribute/screens/landing-parts/questions.tsx',
    'components/contribute/screens/landing-parts/foot.tsx',
    'components/contribute/screens/landing-parts/start-button.tsx',
    'components/contribute/screens/landing-view.tsx',
    'app/(public)/contribute/about/page.tsx',
    'components/workspace/getting-in/landing-band.tsx',
    'components/workspace/getting-in/resume-link.tsx',
    'components/workspace/agent/coming-soon.tsx',
    'components/workspace/agent/sign-in-dialog.tsx',
    'lib/contribute/landing-copy.ts',
    'lib/workspace/mcp/plugin-tools.ts',
    'lib/contribute/landing-proof.ts',
    'lib/contribute/faq.ts',
  ],
  states: [
    {
      id: 'visitor',
      title:
        'Signed out: the newest merged pull request at the top, the plugin per tool, the hosted agent below it, three merged through GitRanks',
      path: '/contribute',
      signedOut: true,
      height: 5200,
      // As the layout frames it for a visitor: the header's line, no tabs.
      render: () => publicPage(<Landing viewer="visitor" start={VISITOR} noted={[]} {...LANDING_LIVE} />),
    },
    {
      id: 'phone',
      title: 'Signed out, on a phone: the parts stacked, the plugin before the top card',
      path: '/contribute',
      signedOut: true,
      width: 390,
      height: 9800,
      render: () => publicPage(<Landing viewer="visitor" start={VISITOR} noted={[]} {...LANDING_LIVE} />),
    },
    {
      id: 'about',
      title:
        'How Contribute works, for a member: the same page, Go to your issues; the public ledger closed, so "Merged through GitRanks" stands alone',
      path: '/contribute/about',
      height: 5200,
      render: () =>
        publicPage(
          <Landing viewer="signed-in" start={{ member: true }} noted={[]} {...LANDING_LIVE} ledgerOpen={false} />,
        ),
    },
    {
      id: 'less',
      title: 'Less to show: one or two merged (no rows), only an open one, none at all',
      path: '/contribute',
      signedOut: true,
      height: 2000,
      // The head of each case; below it the page goes on as for a visitor, without "Merged through GitRanks".
      render: () => (
        <>
          {LESS_TO_SHOW.map(({ title, read }) => (
            <div key={title} className="border-b">
              <p className="mx-auto max-w-7xl px-4 pt-4 text-sm font-semibold text-muted-foreground">{title}</p>
              <LandingHead start={VISITOR} stats={LANDING_STATS} card={landingProofOf(read).card} />
            </div>
          ))}
        </>
      ),
    },
  ],
};

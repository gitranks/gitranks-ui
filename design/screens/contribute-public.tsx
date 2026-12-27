import type { Screen } from '../registry';
import { publicPage } from './contribute-frames';
import { TermsScreen } from '@/app/terms/terms';
import { ContinueScreen } from '@/components/contribute/screens/continue-view';
import { FaqScreen } from '@/components/contribute/screens/faq';
import { LedgerScreen } from '@/components/contribute/screens/ledger-view';
import { McpDocsScreen } from '@/components/contribute/screens/mcp-docs';
import { Header } from '@/components/layout/header/header';
import { CONTRIBUTE_MADE_LINKS, MadePage } from '@/components/workspace/fix-page/made-page';
import { HeaderLine } from '@/components/workspace/shell/header-line';
import { emptyLedger, ledger, publicLedger } from '@/lib/contribute/__fixtures__/ledger';
import {
  agentOpenedTimeline,
  autopilotTimeline,
  closedTimeline,
  mergedTimeline,
  ownAgentTimeline,
  stoppedTimeline,
} from '@/lib/workspace/__fixtures__/pr-timeline';
import type { PrTimelineFieldsFragment } from '@/lib/workspace/graphql/pr-timeline.generated';

/** The ledger as its page draws it: the site header and its line, no Contribute tabs. */
const ledgerPage = (view: typeof ledger) => (
  <>
    <Header section="contribute" />
    <HeaderLine />
    <LedgerScreen ledger={view} />
  </>
);

/** A pull request's public timeline as its page draws it: the site header, no Contribute tabs. */
const prTimelinePage = (timeline: PrTimelineFieldsFragment) => (
  <>
    <Header section="contribute" />
    <MadePage
      timeline={timeline}
      made="CONTRIBUTE"
      helped={timeline.helped ? { helpedBy: ['mara-k', 'lindqvist'], helpedNamed: 2 } : null}
      {...CONTRIBUTE_MADE_LINKS}
    />
  </>
);
const PR_TIMELINE_PATH = '/contribute/pr/driftwood-js/driftwood/1419';

export const CONTRIBUTE_PR_TIMELINE_SCREEN: Screen = {
  id: 'contribute-pr-timeline',
  title: 'Pull request timeline',
  area: 'contribute',
  route: '/contribute/pr/[owner]/[repo]/[number]',
  sources: [
    'app/(pr-timeline)/contribute/pr/[owner]/[repo]/[number]/page.tsx',
    'components/workspace/fix-page/made-page.tsx',
    'components/workspace/fix-page/how-it-was-made.tsx',
    'lib/workspace/pr-timeline/pr-timeline-made.ts',
  ],
  states: [
    {
      id: 'merged',
      title: 'Merged after one review round',
      path: PR_TIMELINE_PATH,
      signedOut: true,
      height: 1500,
      render: () => prTimelinePage(mergedTimeline),
    },
    {
      id: 'closed',
      title: 'Closed by a maintainer',
      path: PR_TIMELINE_PATH,
      signedOut: true,
      height: 1250,
      render: () => prTimelinePage(closedTimeline),
    },
    {
      id: 'stopped',
      title: 'A maintainer stopped GitRanks work',
      path: PR_TIMELINE_PATH,
      signedOut: true,
      height: 1250,
      render: () => prTimelinePage(stoppedTimeline),
    },
    {
      id: 'own-agent',
      title: 'The contributor’s own agent',
      path: PR_TIMELINE_PATH,
      signedOut: true,
      height: 1150,
      render: () => prTimelinePage(ownAgentTimeline),
    },
    {
      id: 'agent-opened',
      title: 'Opened by the contributor’s own agent',
      path: PR_TIMELINE_PATH,
      signedOut: true,
      height: 900,
      render: () => prTimelinePage(agentOpenedTimeline),
    },
    {
      id: 'autopilot',
      title: 'Autopilot, some checks failed',
      path: PR_TIMELINE_PATH,
      signedOut: true,
      height: 1200,
      render: () => prTimelinePage(autopilotTimeline),
    },
    {
      id: 'phone',
      title: 'Merged · phone',
      path: PR_TIMELINE_PATH,
      signedOut: true,
      width: 390,
      height: 3000,
      render: () => prTimelinePage(mergedTimeline),
    },
  ],
};

export const CONTRIBUTE_LEDGER_SCREEN: Screen = {
  id: 'contribute-ledger',
  title: 'Contribute ledger',
  area: 'contribute',
  route: '/contribute/ledger',
  sources: ['app/(public)/contribute/ledger/page.tsx', 'components/contribute/screens/ledger-view.tsx'],
  states: [
    {
      id: 'preview',
      title: 'Preview: only the list sees it, the bar on top',
      path: '/contribute/ledger',
      height: 2400,
      render: () => ledgerPage(ledger),
    },
    {
      id: 'public-phone',
      title: 'Public · phone',
      path: '/contribute/ledger',
      signedOut: true,
      width: 390,
      height: 4600,
      render: () => ledgerPage(publicLedger),
    },
    {
      id: 'empty',
      title: 'No pull requests yet',
      path: '/contribute/ledger',
      height: 1500,
      render: () => ledgerPage(emptyLedger),
    },
  ],
};

export const CONTRIBUTE_MCP_SCREEN: Screen = {
  id: 'contribute-mcp',
  title: 'Documentation',
  area: 'contribute',
  route: '/contribute/mcp',
  sources: [
    'app/(public)/contribute/mcp/page.tsx',
    'components/contribute/screens/mcp-docs.tsx',
    'components/contribute/screens/mcp-docs/',
    'components/contribute/screens/public-pages.tsx',
    'lib/contribute/mcp-docs.ts',
  ],
  states: [
    {
      id: 'signed-out',
      title: 'Signed out: the plugin per tool, what to say, the known limits, then the server by hand',
      path: '/contribute/mcp',
      signedOut: true,
      height: 6100,
      render: () => publicPage(<McpDocsScreen />),
    },
  ],
};

export const CONTRIBUTE_FAQ_SCREEN: Screen = {
  id: 'contribute-faq',
  title: 'Questions',
  area: 'contribute',
  route: '/contribute/faq',
  sources: [
    'app/(public)/contribute/faq/page.tsx',
    'components/contribute/screens/faq.tsx',
    'components/contribute/screens/public-pages.tsx',
    'lib/contribute/faq.ts',
    'lib/contribute/mcp-docs.ts',
  ],
  states: [
    {
      id: 'signed-out',
      title: 'Signed out',
      path: '/contribute/faq',
      signedOut: true,
      height: 2900,
      render: () => publicPage(<FaqScreen />),
    },
  ],
};

export const CONTRIBUTE_CONTINUE_SCREEN: Screen = {
  id: 'contribute-continue',
  title: 'Continue in another agent: for a client with no terminal',
  area: 'contribute',
  route: '/contribute/continue',
  sources: [
    'app/(public)/contribute/continue/page.tsx',
    'components/contribute/screens/continue-view.tsx',
    'components/contribute/screens/public-pages.tsx',
    'lib/contribute/continue-page.ts',
  ],
  states: [
    {
      id: 'signed-out',
      title: 'Signed out',
      path: '/contribute/continue',
      signedOut: true,
      height: 1500,
      render: () => publicPage(<ContinueScreen />),
    },
    {
      id: 'phone',
      title: 'On a phone',
      path: '/contribute/continue',
      signedOut: true,
      width: 390,
      height: 2400,
      render: () => publicPage(<ContinueScreen />),
    },
  ],
};

export const CONTRIBUTE_TERMS_SCREEN: Screen = {
  id: 'contribute-terms',
  title: 'Terms, with the Contribute section',
  area: 'contribute',
  route: '/terms',
  sources: ['app/terms/page.tsx', 'components/layout/legal-page.tsx'],
  states: [
    {
      id: 'launched',
      title: "Once Contribute is open: its section and Learn's",
      path: '/terms',
      signedOut: true,
      height: 5600,
      render: () => <TermsScreen contribute />,
    },
  ],
};

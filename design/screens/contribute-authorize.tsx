import type { ReactNode } from 'react';

import type { Screen } from '../registry';
import { AuthorizeScreen, type AuthorizeState } from '@/components/contribute/screens/authorize-view';
import { Header } from '@/components/layout/header/header';
import type { ContributeOAuthRequestFieldsFragment } from '@/lib/workspace/graphql/agent.generated';

/**
 * The page where a person allows their agent (`/contribute/authorize`): "How it works" above what the agent will be
 * able to do, then Allow; and "Already allowed", with "Finish setting up" for a person who has gone through neither
 * onboarding. Held back from the export (`exported: false`): the export is at its file limit.
 */

const ID = 'aBcDeFgHiJkLmNoPqRsTuVwXyZ0123456789-_abcde';
const PATH = `/contribute/authorize?request=${ID}`;

const REQUEST: ContributeOAuthRequestFieldsFragment = {
  status: 'PENDING',
  clientName: 'Claude Code',
  clientWhere: { kind: 'LOOPBACK', label: 'this computer' },
  previewAllowed: true,
  reusesConnection: false,
  replaces: null,
  waiting: { count: 12 },
};

const ASK_TITLES = {
  DIRECT:
    'The ask of an agent that opens the pull request itself: what GitRanks will and will not do, and the word to say',
  BOTH: 'The ask of an agent whose tool still has the earlier version: nothing on who opens the pull request',
  BUILD: 'The ask for GitRanks Build',
} as const;

/** A request whose page says `words`. */
const asking = (words: keyof typeof ASK_TITLES): ContributeOAuthRequestFieldsFragment => ({
  ...REQUEST,
  words,
  audience: words === 'BUILD' ? 'BUILD' : 'CONTRIBUTE',
  serverName: words === 'BUILD' ? 'GitRanks Build' : 'GitRanks Contribute',
});

/** The page as it is drawn: the site header, then the card in its column. */
const frame = (children: ReactNode) => (
  <>
    <Header />
    <main className="mx-auto flex w-full max-w-xl flex-col px-4 pt-10 pb-16">{children}</main>
  </>
);
const draw = (state: AuthorizeState) => frame(<AuthorizeScreen state={state} />);

export const CONTRIBUTE_AUTHORIZE_SCREENS: Screen[] = [
  {
    id: 'contribute-authorize',
    title: 'Allow an agent: how it works, what it can do, and after Allow',
    area: 'contribute',
    route: '/contribute/authorize',
    exported: false,
    sources: [
      'app/(public)/contribute/authorize/page.tsx',
      'components/contribute/screens/authorize-view.tsx',
      'components/contribute/screens/authorize-actions.tsx',
      'components/contribute/screens/authorize-next-step.tsx',
      'components/contribute/screens/authorize-words.tsx',
      'lib/workspace/mcp/consent-words.ts',
      'lib/workspace/mcp/oauth-consent.ts',
    ],
    states: [
      {
        id: 'ask',
        title: 'The ask: "How it works" above what the agent will be able to do, then Allow',
        path: PATH,
        height: 1080,
        render: () => draw({ kind: 'pending', requestId: ID, login: 'octocat', request: REQUEST }),
      },
      {
        id: 'allowed',
        title: 'Already allowed: what to ask the agent',
        path: PATH,
        height: 760,
        render: () => draw({ kind: 'approved', requestId: ID, request: { ...REQUEST, status: 'APPROVED' } }),
      },
      ...(['DIRECT', 'BOTH', 'BUILD'] as const).map((words) => ({
        id: `ask-${words.toLowerCase()}`,
        title: ASK_TITLES[words],
        path: PATH,
        height: 760,
        render: () => draw({ kind: 'pending', requestId: ID, login: 'octocat', request: asking(words) }),
      })),
      {
        id: 'allowed-direct',
        title: 'Already allowed, an agent that opens the pull request itself: the word to say',
        path: PATH,
        height: 760,
        render: () => draw({ kind: 'approved', requestId: ID, request: { ...asking('DIRECT'), status: 'APPROVED' } }),
      },
    ],
  },
];

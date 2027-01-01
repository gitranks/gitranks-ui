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
  serverName: 'GitRanks Contribute',
  audience: 'CONTRIBUTE',
  cancelUrl: null,
  clientName: 'Claude Code',
  clientWhere: { kind: 'LOOPBACK', label: 'this computer' },
  previewAllowed: true,
  reusesConnection: false,
  replaces: null,
  waiting: { count: 12 },
};

/** The same agent, asking for GitRanks Build. */
const BUILD_REQUEST: ContributeOAuthRequestFieldsFragment = {
  ...REQUEST,
  serverName: 'GitRanks Build',
  audience: 'BUILD',
};

/** The same agent, where the agent opens the pull request itself. The name is the one Claude Code gives with the plugin. */
const DIRECT_REQUEST: ContributeOAuthRequestFieldsFragment = {
  ...REQUEST,
  words: 'DIRECT',
  clientName: 'Claude Code (plugin:gitranks-contribute:gitranks)',
};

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
      {
        id: 'ask-build',
        title: 'The ask of an agent for GitRanks Build: what it does there',
        path: PATH,
        height: 560,
        render: () => draw({ kind: 'pending', requestId: ID, login: 'octocat', request: BUILD_REQUEST }),
      },
      {
        id: 'allowed-build',
        title: 'Already allowed on GitRanks Build: back to the start page',
        path: PATH,
        height: 420,
        render: () => draw({ kind: 'approved', requestId: ID, request: { ...BUILD_REQUEST, status: 'APPROVED' } }),
      },
      {
        id: 'ask-direct',
        title: 'The ask of an agent that opens the pull request itself: what GitRanks will and will not do',
        path: PATH,
        height: 900,
        render: () => draw({ kind: 'pending', requestId: ID, login: 'octocat', request: DIRECT_REQUEST }),
      },
      {
        id: 'ask-direct-codex',
        title:
          'The same from Codex, for a long account name, a web address we do not know, and a connection it replaces',
        path: PATH,
        height: 1000,
        render: () =>
          draw({
            kind: 'pending',
            requestId: ID,
            login: 'averyveryverylongaccountnameof39letters',
            request: {
              ...DIRECT_REQUEST,
              words: 'BOTH',
              clientName: 'Codex',
              clientWhere: { kind: 'WEB', label: 'agent.example' },
              replaces: { name: 'Codex, May' },
            },
          }),
      },
      {
        id: 'allowed-direct',
        title: 'Already allowed, an agent that opens the pull request itself: the word to say',
        path: PATH,
        height: 420,
        render: () => draw({ kind: 'approved', requestId: ID, request: { ...DIRECT_REQUEST, status: 'APPROVED' } }),
      },
    ],
  },
];

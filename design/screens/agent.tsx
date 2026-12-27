import type { ReactNode } from 'react';

import type { Screen } from '../registry';
import { LevelScreen } from '@/app/(workspace)/my/agent/components/agent-pages';
import { Header } from '@/components/layout/header/header';
import { Button } from '@/components/ui/button';
import { AgentScreen } from '@/components/workspace/agent/agent-screen';
import {
  AUTOPILOT_CONFIRM_ACTION,
  AUTOPILOT_CONFIRM_LEAD,
  AUTOPILOT_CONFIRM_TITLE,
  AUTOPILOT_HOW_LEAD,
  AUTOPILOT_HOW_TITLE,
  AutopilotConfirmLines,
  AutopilotHowItWorks,
  AutopilotRecord,
} from '@/components/workspace/agent/autopilot';
import { WorkspaceTabsNav } from '@/components/workspace/shell/workspace-tabs-nav';
import { activityOf, FOLLOW_UP, QUEUED, READY, runOf, WORKING } from '@/lib/workspace/__fixtures__/agent-runs';
import {
  agentTabViews,
  contributor,
  mcpToken,
  NOW,
  settings,
  views,
} from '@/lib/workspace/__fixtures__/contribute-views';
import { learnerPageOf, OWN_LEARN, pageOf, previewPageOf } from '@/lib/workspace/__fixtures__/runs';
import type { ContributeView } from '@/lib/workspace/contribute.types';
import type { ContributeActivityFieldsFragment } from '@/lib/workspace/graphql/activity.generated';

/*
 * The Agent tab and the page of the hosted agent's level: what the agents do now, what they did, then how each is set
 * up. Each case drawn from the page's own parts with fixtures.
 */

/**
 * A dialog drawn open over its page: a portal renders nothing on the server, so the catalogue draws the dialog's own
 * parts (its title, lead and body, exported beside it) in the box the dialog uses.
 */
function OpenDialog({ page, title, children }: { page: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="relative">
      {page}
      <div className="absolute inset-0 flex items-start justify-center bg-black/50 px-4 pt-28">
        <div
          role="dialog"
          aria-label={title}
          className="grid w-full max-w-lg gap-4 rounded-lg border bg-background p-6 shadow-lg"
        >
          <h2 className="text-lg font-semibold">{title}</h2>
          {children}
        </div>
      </div>
    </div>
  );
}

/** Autopilot open and unlocked, the level below it: what the confirmation shows over. */
const autopilotOff: ContributeView = {
  ...views.autopilotUnlocked,
  contributor: views.autopilotUnlocked.contributor
    ? { ...views.autopilotUnlocked.contributor, settings: { ...settings, hostedLevel: 'NEXT' } }
    : null,
};

/** The Agent tab with the hosted agent at a level: its contributor's settings and autopilot record as given. */
const agentAt = (
  hostedLevel: 'MANUAL' | 'NEXT' | 'AUTOPILOT',
  autopilot: Partial<NonNullable<ContributeView['contributor']>['autopilot']> = {},
  patch: Partial<ContributeView> = {},
): ContributeView => ({
  ...agentTabViews.both,
  contributor: contributor({
    settings: { ...settings, hostedLevel },
    autopilot: { ...contributor().autopilot, available: true, ...autopilot },
  }),
  ...patch,
});

/** Autopilot chosen, then locked again. */
const relocked = agentAt('AUTOPILOT', { mergedCount: 6, mergedToUnlock: 4, lockedAt: '2026-10-20T08:00:00.000Z' });

/** Five connections, two of them signed in (to Contribute and to Build), three named alike, each last used at its own time: two show, three fold. */
const withFive: ContributeView = {
  ...agentTabViews.both,
  ownAgent: {
    paths: { hosted: true, mcp: true },
    tokens: [
      {
        ...mcpToken({ id: 'T_1', name: 'Claude', last4: null, lastUsedAt: '2026-10-28T11:40:00.000Z' }),
        kind: 'OAUTH',
        audience: 'CONTRIBUTE',
        serverName: 'GitRanks Contribute',
      },
      {
        ...mcpToken({ id: 'T_2', name: 'Cursor', last4: null, lastUsedAt: '2026-10-28T09:00:00.000Z' }),
        kind: 'OAUTH',
        audience: 'BUILD',
        serverName: 'GitRanks Build',
      },
      mcpToken({ id: 'T_3', name: 'Claude', last4: 'p8Wd', lastUsedAt: '2026-10-27T20:00:00.000Z' }),
      mcpToken({ id: 'T_4', name: 'Claude', last4: 'a1Bc', lastUsedAt: '2026-10-21T08:00:00.000Z' }),
      mcpToken({ id: 'T_5', name: 'Codex on Linux', last4: 'z7Yu', createdAt: '2026-10-10T08:00:00.000Z' }),
    ],
  },
};

/** Both agents at work, a run queued behind the hosted one, and a run that ended a moment ago. */
const BUSY = activityOf(
  WORKING,
  FOLLOW_UP,
  QUEUED,
  runOf({
    attemptId: 'att_own',
    runner: 'MCP',
    nameWithOwner: 'tidewave/tide',
    number: 958,
    title: 'Dark mode toggle flashes on first load',
    spendUsd: 0,
    budgetUsd: null,
    lastCallAt: '2026-10-31T11:59:00.000Z',
  }),
  { ...READY, attemptId: 'att_done', phase: 'DONE' },
);

/** Every tab, as a person with the Contribute sign sees them. */
const TABS = ['contribute', 'pull-requests', 'agent', 'settings'] as const;

/** The page as the workspace's layout frames it: the site header, then the tabs. */
const frame = (
  children: ReactNode,
  activity: ContributeActivityFieldsFragment = activityOf(),
  needsYou: number | null = 2,
) => (
  <>
    <Header />
    <WorkspaceTabsNav tabs={TABS} activity={activity} needsYou={needsYou} />
    {children}
  </>
);

const AGENT_SCREEN: Screen = {
  id: 'agent',
  title: 'Agent',
  area: 'workspace',
  route: '/my/agent',
  sources: [
    'components/workspace/agent/agent-screen.tsx',
    'components/workspace/agent/agent-now.tsx',
    'components/workspace/agent/agent-runs.tsx',
    'components/workspace/agent/runs-preview.tsx',
    'components/workspace/agent/hosted-agent-block.tsx',
    'components/workspace/agent/own-agent-block.tsx',
    'components/workspace/agent/agent-first.tsx',
  ],
  states: [
    {
      id: 'nothing-connected',
      title: 'Nothing connected now: the two ways, your own agent recommended',
      path: '/my/agent',
      height: 900,
      render: () =>
        frame(
          <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 pt-8 pb-16">
            <AgentScreen view={agentTabViews.nothing} runs={pageOf({ items: [] })} now={NOW} />
          </main>,
        ),
    },
    {
      id: 'no-sign',
      title: 'Neither sign, by its address: no tabs, both ways lead into the flow',
      path: '/my/agent',
      height: 800,
      render: () => (
        <>
          <Header />
          <WorkspaceTabsNav tabs={[]} />
          <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 pt-8 pb-16">
            <AgentScreen view={agentTabViews.noSign} runs={pageOf({ items: [] })} now={NOW} />
          </main>
        </>
      ),
    },
    {
      id: 'learn-sign-only',
      title: "The Learn sign only: no tabs, your own agent on the Agent tab's connect page, a Claude key in the flow",
      path: '/my/agent',
      height: 800,
      render: () => (
        <>
          <Header />
          <WorkspaceTabsNav tabs={[]} poll />
          <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 pt-8 pb-16">
            <AgentScreen view={agentTabViews.learnSignOnly} runs={pageOf({ items: [] })} now={NOW} />
          </main>
        </>
      ),
    },
    {
      id: 'working',
      title: 'The hosted agent at work: Right now first, then the runs, then the setup',
      path: '/my/agent',
      height: 2300,
      render: () =>
        frame(
          <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 pt-8 pb-16">
            <AgentScreen
              view={agentTabViews.both}
              runs={previewPageOf()}
              activity={activityOf(WORKING)}
              counts={{ prBound: 1, queued: 0 }}
              now={NOW}
            />
          </main>,
          activityOf(WORKING),
        ),
    },
    {
      id: 'busy',
      title: 'Both agents at work, one run queued, one just finished; five connections, three folded',
      path: '/my/agent',
      height: 2700,
      render: () =>
        frame(
          <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 pt-8 pb-16">
            <AgentScreen view={withFive} runs={previewPageOf()} activity={BUSY} now={NOW} />
          </main>,
          BUSY,
        ),
    },
    {
      id: 'summary',
      title: 'Both agents set up, none at work: no Right now, the runs first',
      path: '/my/agent',
      height: 2300,
      render: () =>
        frame(
          <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 pt-8 pb-16">
            <AgentScreen view={agentTabViews.both} runs={previewPageOf()} now={NOW} />
          </main>,
        ),
    },
    {
      id: 'autopilot-relocked',
      title: 'Autopilot chosen, then locked again: the level row says it works as the level above',
      path: '/my/agent',
      height: 2300,
      render: () =>
        frame(
          <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 pt-8 pb-16">
            <AgentScreen view={relocked} runs={previewPageOf()} counts={{ prBound: 1, queued: 0 }} now={NOW} />
          </main>,
        ),
    },
    {
      id: 'learner',
      title: 'A learner: their own agent, the hosted agent closed to a line',
      path: '/my/agent',
      height: 1300,
      render: () =>
        frame(
          <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 pt-8 pb-16">
            <AgentScreen view={agentTabViews.learner} runs={learnerPageOf()} activity={activityOf(WORKING)} now={NOW} />
          </main>,
        ),
    },
    {
      id: 'own-only',
      title: 'Their own agent alone: what the hosted agent is',
      path: '/my/agent',
      height: 1500,
      render: () =>
        frame(
          <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 pt-8 pb-16">
            <AgentScreen view={agentTabViews.ownOnly} runs={previewPageOf({ items: [OWN_LEARN] })} now={NOW} />
          </main>,
        ),
    },
    {
      id: 'own-no-runs',
      title: 'Their own agent just connected, no runs yet: the line says what to ask it',
      path: '/my/agent',
      height: 1500,
      render: () =>
        frame(
          <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 pt-8 pb-16">
            <AgentScreen view={agentTabViews.ownOnly} runs={pageOf({ items: [] })} now={NOW} />
          </main>,
        ),
    },
    {
      id: 'hosted-only',
      title: 'The hosted agent alone: no agent connected',
      path: '/my/agent',
      height: 2100,
      render: () =>
        frame(
          <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 pt-8 pb-16">
            <AgentScreen view={agentTabViews.hostedOnly} runs={pageOf({ items: [] })} now={NOW} />
          </main>,
        ),
    },
    {
      id: 'key-refused',
      title: 'The key refused: the notice above the hosted agent, which is first of the two',
      path: '/my/agent',
      height: 2300,
      render: () =>
        frame(
          <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 pt-8 pb-16">
            <AgentScreen view={agentTabViews.keyInvalid} runs={undefined} now={NOW} />
          </main>,
        ),
    },
    {
      id: 'phone',
      title: 'Phone',
      path: '/my/agent',
      width: 390,
      height: 3400,
      render: () =>
        frame(
          <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 pt-8 pb-16">
            <AgentScreen view={agentTabViews.both} runs={previewPageOf()} now={NOW} />
          </main>,
        ),
    },
  ],
};

const AGENT_LEVEL_SCREEN: Screen = {
  id: 'agent-level',
  title: 'Agent: how much it does by itself',
  area: 'workspace',
  route: '/my/agent/level',
  sources: [
    'app/(workspace)/my/agent/components/agent-pages.tsx',
    'components/workspace/agent/hosted-agent-control.tsx',
    'components/workspace/agent/hosted-level-picker.tsx',
    'components/workspace/agent/autopilot.tsx',
  ],
  states: [
    {
      id: 'levels',
      title: 'The three levels, the stored one selected, with when the next issue starts',
      path: '/my/agent/level',
      height: 800,
      render: () =>
        frame(
          <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pt-8 pb-16">
            <LevelScreen view={agentAt('NEXT')} counts={{ prBound: 1, queued: 0 }} now={NOW} />
          </main>,
        ),
    },
    {
      id: 'autopilot-relocked',
      title: 'Autopilot chosen, then locked again: it works as the level above',
      path: '/my/agent/level',
      height: 800,
      render: () =>
        frame(
          <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pt-8 pb-16">
            <LevelScreen view={relocked} counts={{ prBound: 1, queued: 0 }} now={NOW} />
          </main>,
        ),
    },
    {
      id: 'no-key',
      title: 'Their own agent alone: the levels come with a Claude key',
      path: '/my/agent/level',
      height: 600,
      render: () =>
        frame(
          <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pt-8 pb-16">
            <LevelScreen view={agentTabViews.ownOnly} now={NOW} />
          </main>,
        ),
    },
    {
      id: 'phone',
      title: 'Phone',
      path: '/my/agent/level',
      width: 390,
      height: 1500,
      render: () =>
        frame(
          <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pt-8 pb-16">
            <LevelScreen view={agentAt('MANUAL')} now={NOW} />
          </main>,
        ),
    },
    {
      id: 'autopilot-how',
      title: 'How autopilot works, at launch',
      path: '/my/agent/level',
      height: 1100,
      render: () =>
        frame(
          <OpenDialog
            title={AUTOPILOT_HOW_TITLE}
            page={
              <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pt-8 pb-16">
                <LevelScreen view={views.autopilotComing} now={NOW} />
              </main>
            }
          >
            <p className="text-sm text-muted-foreground">{AUTOPILOT_HOW_LEAD}</p>
            <AutopilotHowItWorks
              autopilot={views.autopilotComing.contributor.autopilot}
              login={views.autopilotComing.contributor.login}
            />
            <div className="border-t pt-3">
              <AutopilotRecord autopilot={views.autopilotComing.contributor.autopilot} />
            </div>
          </OpenDialog>,
        ),
    },
    {
      id: 'autopilot-confirm',
      title: 'Turning autopilot on: confirm first',
      path: '/my/agent/level',
      height: 1100,
      render: () =>
        frame(
          <OpenDialog
            title={AUTOPILOT_CONFIRM_TITLE}
            page={
              <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pt-8 pb-16">
                <LevelScreen view={autopilotOff} now={NOW} />
              </main>
            }
          >
            <p className="text-sm text-muted-foreground">{AUTOPILOT_CONFIRM_LEAD}</p>
            <AutopilotConfirmLines />
            <span className="text-sm font-semibold text-link">{AUTOPILOT_HOW_TITLE}</span>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline">
                Cancel
              </Button>
              <Button type="button">{AUTOPILOT_CONFIRM_ACTION}</Button>
            </div>
          </OpenDialog>,
        ),
    },
  ],
};

/** The Agent tab's screens, in the order the catalogue lists them. */
export const AGENT_SCREENS: Screen[] = [AGENT_SCREEN, AGENT_LEVEL_SCREEN];

import type { ReactNode } from 'react';

import type { Screen } from '../registry';
import { AGENT_SCREENS } from './agent';
import { SETTINGS_SCREEN } from './settings';
import { FormSettingsScreen } from '@/app/(workspace)/my/agent/components/agent-pages';
import {
  GithubSettingsScreen,
  PullRequestsSettingsScreen,
} from '@/app/(workspace)/my/settings/components/settings-pages';
import { Header } from '@/components/layout/header/header';
import { AgentConnectView } from '@/components/workspace/agent/agent-connect-view';
import { RunsScreen } from '@/components/workspace/agent/runs-view';
import { WorkspaceTabsNav } from '@/components/workspace/shell/workspace-tabs-nav';
import { LearnPill } from '@/components/workspace/ui/learn-pill';
import { LimitNotice } from '@/components/workspace/ui/limit-notice';
import { Pagination } from '@/components/workspace/ui/pagination';
import { RefChips } from '@/components/workspace/ui/ref-chips';
import { ShowMore } from '@/components/workspace/ui/show-more';
import { activityOf } from '@/lib/workspace/__fixtures__/agent-runs';
import { mcpToken, NOW, views } from '@/lib/workspace/__fixtures__/contribute-views';
import { pageOf } from '@/lib/workspace/__fixtures__/runs';
import { runsQueryOf } from '@/lib/workspace/agent/runs';
import type { ContributeActivityFieldsFragment } from '@/lib/workspace/graphql/activity.generated';

/** A made-up token of the real shape, as the connect page shows it once. */
const SHOWN_TOKEN = 'gr_8Kq2vN4tXb7RwL1mZc9HpYe3Ud6SfA0jQg5Ko2Ti8Lm';

/** Every tab, as a person with the Contribute sign sees them. */
const TABS = ['contribute', 'pull-requests', 'agent', 'settings'] as const;

/** The page as the workspace's layout frames it: the site header (it marks itself by the path), then the tabs. */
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

/** A page's own container, as its `page.tsx` draws it. */
const MAIN = 'mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 pt-7 pb-16';

const noop = () => {};
export const WORKSPACE_SCREENS: Screen[] = [
  {
    id: 'agent-runs',
    title: 'Agent runs',
    area: 'workspace',
    route: '/my/agent/runs',
    sources: [
      'components/workspace/agent/runs-view.tsx',
      'components/workspace/agent/runs-list.tsx',
      'components/workspace/agent/runs-tiles.tsx',
      'lib/workspace/agent/runs.ts',
    ],
    states: [
      {
        id: 'history',
        title: 'History: a page of 20, the page in the address',
        path: '/my/agent/runs?page=2',
        height: 2000,
        render: () =>
          frame(
            <main className={MAIN}>
              <RunsScreen
                view={views.active}
                page={pageOf({ totals: { ...pageOf().totals, runs: 46 } })}
                query={runsQueryOf({})}
                number={2}
                now={NOW}
              />
            </main>,
          ),
      },
    ],
  },
  {
    id: 'agent-connect',
    title: 'Connect your own agent',
    area: 'workspace',
    route: '/my/agent/connect',
    sources: [
      'components/workspace/agent/connect-view.tsx',
      'components/workspace/agent/agent-connect.tsx',
      'components/workspace/agent/use-agent-connect.ts',
      'lib/workspace/agent/agent-connect-state.ts',
      'components/workspace/agent/agent-connect-view.tsx',
      'components/workspace/agent/agent-picker.tsx',
      'components/workspace/agent/connect-token-step.tsx',
      'components/workspace/agent/connect-sign-in-step.tsx',
      'components/workspace/agent/connect-hello-step.tsx',
      'lib/workspace/agent/agent-connect.ts',
    ],
    states: [
      {
        id: 'token',
        title: 'The token and its setup: Claude Code',
        path: '/my/agent/connect',
        height: 1500,
        render: () =>
          frame(
            <main className="mx-auto flex w-full max-w-7xl flex-col gap-7 px-4 pt-9 pb-16">
              <AgentConnectView
                client="claude-code"
                onClient={noop}
                stage="token"
                shown={SHOWN_TOKEN}
                os="mac"
                detectedOs="mac"
                onOs={noop}
                onCreate={noop}
                onAdded={noop}
                onReopen={noop}
                onReplace={noop}
              />
            </main>,
          ),
      },
      {
        id: 'connected-learn-sign-only',
        title: 'Connected, the Learn sign only: the page stays, with "Finish setting up" and Learn',
        path: '/my/agent/connect',
        height: 1100,
        render: () => (
          <>
            <Header />
            <WorkspaceTabsNav tabs={[]} poll />
            <main className="mx-auto flex w-full max-w-7xl flex-col gap-7 px-4 pt-9 pb-16">
              <AgentConnectView
                client="claude-code"
                onClient={noop}
                stage="added"
                shown={null}
                os="mac"
                detectedOs="mac"
                onOs={noop}
                onCreate={noop}
                onAdded={noop}
                onReopen={noop}
                onReplace={noop}
                connected
                stay
                finishSetup
              />
            </main>
          </>
        ),
      },
      {
        id: 'token-antigravity',
        title: "The token in Antigravity's config: one step",
        path: '/my/agent/connect',
        height: 1400,
        render: () =>
          frame(
            <main className="mx-auto flex w-full max-w-7xl flex-col gap-7 px-4 pt-9 pb-16">
              <AgentConnectView
                client="antigravity"
                onClient={noop}
                stage="token"
                shown={SHOWN_TOKEN}
                os="mac"
                detectedOs="mac"
                onOs={noop}
                onCreate={noop}
                onAdded={noop}
                onReopen={noop}
                onReplace={noop}
              />
            </main>,
          ),
      },
      {
        id: 'proof-prompt',
        title: 'From a proof card: the proof prompt last',
        path: '/my/agent/connect?proof=A_OC',
        height: 1500,
        render: () =>
          frame(
            <main className="mx-auto flex w-full max-w-7xl flex-col gap-7 px-4 pt-9 pb-16">
              <AgentConnectView
                client="claude-code"
                onClient={noop}
                stage="added"
                shown={null}
                pending={mcpToken()}
                os="mac"
                detectedOs="mac"
                onOs={noop}
                onCreate={noop}
                onAdded={noop}
                onReopen={noop}
                onReplace={noop}
                proof={{
                  attemptId: 'A_OC',
                  prompt: 'Prove openclaw/openclaw#190186 for GitRanks',
                  prNumber: 190186,
                }}
              />
            </main>,
          ),
      },
    ],
  },
  {
    id: 'workspace-components',
    title: 'Shared parts: references, the limit, pages, show more',
    area: 'workspace',
    route: '/my/pull-requests',
    sources: [
      'components/workspace/ui/ref-chips.tsx',
      'components/workspace/ui/limit-notice.tsx',
      'components/workspace/ui/pagination.tsx',
      'components/workspace/ui/show-more.tsx',
    ],
    states: [
      {
        id: 'all',
        title: 'RefChips, LimitNotice (both wordings), Pagination, ShowMore',
        path: '/my/pull-requests',
        height: 520,
        render: () => (
          <main className={MAIN}>
            <RefChips repo="kelp-db/kelp" issue={1400} pr={{ number: 1419 }}>
              <LearnPill />
            </RefChips>
            <RefChips repo={null} issue={57} />
            <LimitNotice count={8} limit={8} open={8} />
            <LimitNotice count={8} limit={8} open={6} />
            <Pagination page={2} total={46} noun="run" hrefOf={(page) => `/my/agent/runs?page=${page}`} />
            <ShowMore shown={10} total={38} noun="issue" onMore={noop} />
          </main>
        ),
      },
    ],
  },
  ...AGENT_SCREENS,
  SETTINGS_SCREEN,
  {
    id: 'settings-pull-requests',
    title: 'Pull requests',
    area: 'workspace',
    route: '/my/settings/pull-requests',
    sources: [
      'app/(workspace)/my/settings/components/settings-pages.tsx',
      'components/workspace/settings/settings-form.tsx',
      'components/workspace/settings/pull-request-fields.tsx',
      'components/workspace/settings/settings-fields.tsx',
      'lib/workspace/settings/settings-draft.ts',
    ],
    states: [
      {
        id: 'form',
        title: 'The one limit of your own agent, then the hosted agent’s: size, open, attempts, sign-off',
        path: '/my/settings/pull-requests',
        height: 1250,
        render: () =>
          frame(
            <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pt-8 pb-16">
              <PullRequestsSettingsScreen view={views.active} />
            </main>,
          ),
      },
    ],
  },
  {
    id: 'settings-github',
    title: 'GitHub access',
    area: 'workspace',
    route: '/my/settings/github',
    sources: [
      'app/(workspace)/my/settings/components/settings-pages.tsx',
      'components/workspace/agent/access-section.tsx',
    ],
    states: [
      {
        id: 'refused',
        title: 'GitHub sent back another account',
        path: '/my/settings/github?grant=refused',
        height: 700,
        render: () =>
          frame(
            <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pt-8 pb-16">
              <GithubSettingsScreen view={views.grantMissing} grantRefusal="refused" />
            </main>,
          ),
      },
    ],
  },
  {
    id: 'agent-model',
    title: 'Model and effort',
    area: 'workspace',
    route: '/my/agent/model',
    sources: [
      'app/(workspace)/my/agent/components/agent-pages.tsx',
      'components/workspace/settings/settings-form.tsx',
      'components/workspace/settings/budget-fields.tsx',
      'components/workspace/settings/model-fields.tsx',
      'components/workspace/settings/settings-fields.tsx',
      'lib/workspace/settings/settings-draft.ts',
    ],
    states: [
      {
        id: 'form',
        title: 'The hosted agent’s models and effort',
        path: '/my/agent/model',
        height: 900,
        render: () =>
          frame(
            <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pt-8 pb-16">
              <FormSettingsScreen page="model" view={views.active} />
            </main>,
          ),
      },
      {
        id: 'budget',
        title: 'Budget and pacing, attempts at a time in Settings',
        path: '/my/agent/budget#more-limits',
        height: 1200,
        render: () =>
          frame(
            <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pt-8 pb-16">
              <FormSettingsScreen page="budget" view={views.active} />
            </main>,
          ),
      },
    ],
  },
];

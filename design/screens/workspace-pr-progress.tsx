import type { ReactNode } from 'react';

import type { Screen } from '../registry';
import { PullRequestBox } from '@/components/workspace/pr-parts/pr-box';
import { StageStrip } from '@/components/workspace/pr-parts/stage-strip';
import { PR_NOW, prLinks } from '@/lib/workspace/__fixtures__/pull-request';
import { prProgressPages } from '@/lib/workspace/__fixtures__/pull-request-progress';
import type { PullRequestPage } from '@/lib/workspace/pull-request/pull-request-page.types';

/**
 * The box of a pull request's page while an agent works, with the run under way told: its steps, what it does now,
 * the time passed and a hosted run's cost. Held back from the export (`exported: false`): the export is at its file
 * limit.
 */

const PAGE_ROUTE = '/my/pull-requests/[owner]/[repo]/[issue]';
const PAGE_PATH = '/my/pull-requests/harbor-kit/relay/431';

const Case = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="flex flex-col gap-3 border-t pt-4">
    <span className="text-sm font-semibold text-foreground">{title}</span>
    {children}
  </div>
);

const stack = (cases: [string, PullRequestPage][]) => (
  <main className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 pt-7 pb-16">
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">
      {cases.map(([title, page]) => (
        <Case key={title} title={title}>
          <StageStrip page={page} />
          <PullRequestBox page={page} now={PR_NOW} links={prLinks} agent={page.agent} enterKey={false} />
        </Case>
      ))}
    </div>
  </main>
);

const HOSTED: [string, PullRequestPage][] = [
  ['1 · Waiting to start', prProgressPages.queued],
  ['2 · Checking that the issue is still free', prProgressPages.checkingIssue],
  ['3 · The hosted agent reads the issue and decides', prProgressPages.deciding],
  ['4 · The hosted agent writes the fix', prProgressPages.working],
  ['5 · The fix is written and is being checked', prProgressPages.checkingChange],
];

const OTHERS: [string, PullRequestPage][] = [
  ['Your own agent works: no cost to show, its last call and its hold', prProgressPages.own],
  ['A round: the hosted agent answers a review', prProgressPages.round],
];

export const WORKSPACE_PR_PROGRESS_SCREENS: Screen[] = [
  {
    id: 'workspace-pr-progress',
    title: 'A pull request while an agent works',
    area: 'workspace',
    route: PAGE_ROUTE,
    exported: false,
    sources: [
      'components/workspace/pr-parts/pr-progress.tsx',
      'components/workspace/pr-parts/pr-box.tsx',
      'lib/workspace/pull-request/pull-request-progress.ts',
    ],
    states: [
      {
        id: 'hosted',
        title: 'The hosted agent fixes the issue: every step, one under the other',
        path: PAGE_PATH,
        height: 3000,
        render: () => stack(HOSTED),
      },
      {
        id: 'others',
        title: 'Your own agent, and a round',
        path: PAGE_PATH,
        height: 1400,
        render: () => stack(OTHERS),
      },
      {
        id: 'phone',
        title: 'On a phone: the hosted agent writes the fix',
        path: PAGE_PATH,
        width: 390,
        height: 1000,
        render: () => stack([HOSTED[3] as [string, PullRequestPage]]),
      },
    ],
  },
];

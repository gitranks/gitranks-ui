import type { ReactNode } from 'react';

import type { Screen } from '../registry';
import { ApproveScreen, type ApproveScreenProps } from '@/components/workspace/pr-parts/approve-screen';
import { PullRequestIssueCard } from '@/components/workspace/pr-parts/issue-card';
import { StageStrip } from '@/components/workspace/pr-parts/stage-strip';
import {
  prAgentResult,
  prAgentResultWarned,
  prApprovals,
  prFlagged,
  prFlaggedLockfile,
  prFlaggedPatch,
  prLinks,
  prPatch,
  prStages,
} from '@/lib/workspace/__fixtures__/pull-request';

/**
 * Approve and send, as the pull request's page draws it while the newest fix waits for it, from fixtures. Held back
 * from the export (`exported: false`): the export is at its file limit.
 */

const noop = () => {};
const PAGE_ROUTE = '/my/pull-requests/[owner]/[repo]/[issue]';
const PAGE_PATH = '/my/pull-requests/harbor-kit/relay/431';

const frame = (children: ReactNode) => (
  <main className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 pt-7 pb-16">
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">{children}</div>
  </main>
);

/** Approve as the pull request's page draws it: under the issue's card and the strip, in the box's place. */
const approve = (props: Partial<ApproveScreenProps> = {}) =>
  frame(
    <>
      <PullRequestIssueCard page={prStages.approve} lessonHref={prLinks.lesson} backHref={prLinks.back} />
      <StageStrip page={prStages.approve} />
      <ApproveScreen
        made="LEARN"
        issueNumber={431}
        result={prAgentResult}
        approval={prApprovals.send}
        patch={prPatch}
        links={{
          answers: prLinks.answers,
          lesson: prLinks.lesson,
          walkthrough: prLinks.walkthrough,
        }}
        onSend={noop}
        onSendBack={noop}
        initialPane="preview"
        {...props}
      />
    </>,
  );

export const WORKSPACE_APPROVE_SCREENS: Screen[] = [
  {
    id: 'approve-parts',
    title: 'Approve and send',
    area: 'workspace',
    route: PAGE_ROUTE,
    exported: false,
    sources: [
      'components/workspace/pr-parts/approve-screen.tsx',
      'components/workspace/pr-parts/approve-card.tsx',
      'components/workspace/pr-parts/agent-report.tsx',
      'lib/workspace/pull-request/agent-checks.ts',
      'lib/workspace/pull-request/pull-request-approve.ts',
    ],
    states: [
      {
        id: 'send',
        title:
          'Right after the walkthrough: the card with the agent’s facts, then what it did, the pull request and the change',
        path: PAGE_PATH,
        height: 1500,
        render: () => approve(),
      },
      {
        id: 'checks-warn',
        title: 'The agent’s checks warn: a check fails, and its new test passes without the fix',
        path: PAGE_PATH,
        height: 1700,
        render: () => approve({ result: prAgentResultWarned }),
      },
      {
        id: 'no-checks',
        title: 'An agent that reported no checks and no risk: only the size is said',
        path: PAGE_PATH,
        height: 1500,
        render: () => approve({ result: null }),
      },
      {
        id: 'needs',
        title: 'Something is needed first: a title prefix and a sign-off',
        path: PAGE_PATH,
        height: 1500,
        render: () => approve({ approval: prApprovals.needs }),
      },
      {
        id: 'github',
        title: 'GitHub has not given permission yet',
        path: PAGE_PATH,
        height: 1500,
        render: () => approve({ approval: prApprovals.github }),
      },
      {
        id: 'failed',
        title: 'It could not be sent: the same button tries again',
        path: PAGE_PATH,
        height: 1500,
        render: () => approve({ state: 'failed' }),
      },
      {
        id: 'send-back',
        title: 'Send it back to your agent: a field in the note’s place',
        path: PAGE_PATH,
        height: 1500,
        render: () => approve({ initialSendBack: 'Keep the default as it was: no limit unless someone sets one.' }),
      },
      {
        id: 'signed-off',
        title: 'A project that asks for a sign-off, and your settings already give it',
        path: PAGE_PATH,
        height: 1500,
        render: () => approve({ approval: prApprovals.signedOff }),
      },
      {
        id: 'contribute',
        title: 'Contribute: no walkthrough before it, no lesson after',
        path: PAGE_PATH,
        height: 1300,
        render: () =>
          approve({
            made: 'CONTRIBUTE',
            issueNumber: 1274,
            approval: prApprovals.contribute,
            patch: null,
          }),
      },
      {
        id: 'flagged-one',
        title: 'One file to look at before sending: a lockfile, no other package changed',
        path: PAGE_PATH,
        height: 1900,
        render: () => approve({ patch: prFlaggedPatch, flagged: prFlaggedLockfile, onLeaveOut: noop }),
      },
      {
        id: 'flagged-held',
        title: 'Several files to look at, held by autopilot; one is left out',
        path: PAGE_PATH,
        height: 2100,
        render: () =>
          approve({
            made: 'CONTRIBUTE',
            issueNumber: 1274,
            approval: prApprovals.contribute,
            patch: prFlaggedPatch,
            flagged: { ...prFlagged, leftOut: ['package-lock.json'] },
            held: true,
            onLeaveOut: noop,
          }),
      },
      {
        id: 'phone',
        title: 'On a phone',
        path: PAGE_PATH,
        width: 390,
        height: 2300,
        render: () => approve(),
      },
    ],
  },
];

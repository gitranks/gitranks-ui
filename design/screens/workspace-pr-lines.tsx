import type { Screen } from '../registry';
import { ApproveScreen, type ApproveScreenProps } from '@/components/workspace/pr-parts/approve-screen';
import { PullRequestBox } from '@/components/workspace/pr-parts/pr-box';
import {
  PR_NOW,
  prApprovals,
  prLinks,
  prOnlyYouPage,
  prPage,
  prPatch,
  prStages,
} from '@/lib/workspace/__fixtures__/pull-request';
import { orgAccessOf } from '@/lib/workspace/grant/org-access';
import { refusedRepliesWarningOf, takenWarningOf } from '@/lib/workspace/pull-request/press-warnings';
import { coAuthorLineOf } from '@/lib/workspace/pull-request/pull-request-approve';
import { reviewReasonLineOf } from '@/lib/workspace/pull-request/review-reason';

/**
 * The lines a pull request's pages add from the attempt's own read: who else may be on the issue, why the change waits
 * for the person, replies the organization refused, the project's title rule and the co-author line. Held back from the
 * export (`exported: false`): the export is at its file limit.
 */

const PATH = '/my/pull-requests/harbor-kit/relay/431';
const noop = () => {};

const refused = { draftId: 'D_1', asComment: false, lastError: { reason: 'org_restricted', note: '', at: '' } };
const reason = reviewReasonLineOf({ reviewReason: 'beginner_issue', reviewReasonSource: 'good first issue' });
const rule = {
  hard: true,
  source: 'a check',
  types: ['fix', 'feat'],
  scopes: null,
  requireScope: false,
  pattern: null,
};

const BOXES: [string, Partial<Parameters<typeof PullRequestBox>[0]>][] = [
  [
    '1 · The agent stopped: somebody else took the issue',
    {
      page: prPage({ box: 'STOPPED', number: null }),
      ending: { kind: 'no_go', text: 'Two people already said they are working on it' },
      warnings: {
        retry: takenWarningOf({
          retry: { kind: 'OVERRIDE', takenBy: ['mira-k', 'jon-s'] },
          goNoGo: { release: 'taken' },
        } as never),
      },
    },
  ],
  ['2 · Autopilot left it to the person', { page: prStages.approve, reason }],
  [
    '3 · The organization refused the replies in review threads',
    {
      page: prOnlyYouPage('replies_failed'),
      warnings: {
        retryReplies: refusedRepliesWarningOf(
          [refused],
          { threadRepliesBlocked: { org: 'harbor-kit', since: '', lastRefusedAt: '' } },
          orgAccessOf(),
        ),
      },
    },
  ],
];

const approve = (props: Partial<ApproveScreenProps>) => (
  <main className="mx-auto w-full max-w-7xl px-4 pt-8 pb-16">
    <ApproveScreen
      made="CONTRIBUTE"
      repo="harbor-kit/relay"
      issueNumber={431}
      issueTitle="The retry list grows without limit when a webhook keeps failing"
      approval={prApprovals.send}
      patch={prPatch}
      links={{ back: prLinks.approve }}
      onSend={noop}
      onSendBack={noop}
      reason={reason}
      coAuthor={coAuthorLineOf({ prCoAuthored: true })}
      {...props}
    />
  </main>
);

export const WORKSPACE_PR_LINE_SCREENS: Screen[] = [
  {
    id: 'pull-request-lines',
    title: 'A pull request: what to know before a press',
    area: 'workspace',
    route: '/my/pull-requests/[owner]/[repo]/[issue]',
    exported: false,
    sources: [
      'components/workspace/pr-parts/pr-box.tsx',
      'components/workspace/pr-parts/approve-screen.tsx',
      'components/workspace/pr-parts/approve-title.tsx',
      'lib/workspace/pull-request/press-warnings.ts',
      'lib/workspace/pull-request/review-reason.ts',
    ],
    states: [
      {
        id: 'box',
        title: 'The box',
        path: PATH,
        height: 900,
        render: () => (
          <main className="mx-auto flex w-full max-w-4xl flex-col gap-5 px-4 pt-7 pb-16">
            {BOXES.map(([title, props]) => (
              <div key={title} className="flex flex-col gap-3 border-t pt-4">
                <span className="text-sm font-semibold text-foreground">{title}</span>
                <PullRequestBox
                  page={prStages.approve}
                  now={PR_NOW}
                  links={prLinks}
                  enterKey={false}
                  onRetry={noop}
                  onOnlyYou={noop}
                  {...props}
                />
              </div>
            ))}
          </main>
        ),
      },
      {
        id: 'approve',
        title: 'Approve: the title breaks the project’s rule',
        path: `${PATH}/approve`,
        height: 1500,
        render: () => approve({ titleRule: rule }),
      },
      {
        id: 'approve-no-co-author',
        title: 'Approve: a rule no check enforces, and no co-author line',
        path: `${PATH}/approve`,
        height: 1500,
        render: () =>
          approve({
            titleRule: { ...rule, hard: false },
            coAuthor: coAuthorLineOf({ prCoAuthored: false, conventions: { cla: null } as never }),
          }),
      },
    ],
  },
];

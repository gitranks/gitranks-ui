import type { ReactNode } from 'react';

import { OpenRowMenu } from '../open-row-menu';
import type { Screen } from '../registry';
import { IssueRow, type IssueRowProps } from '@/components/workspace/masked-issue/issue-row';
import { MaskedList, MaskedListRow } from '@/components/workspace/masked-issue/masked-list';
import { IssueStartsProvider } from '@/components/workspace/start/start-control';
import { issue } from '@/lib/workspace/__fixtures__/contribute-overview';
import { issueNumbers, looksToday, maskedIssues } from '@/lib/workspace/__fixtures__/masked-issue';
import { issueRowOfContribute } from '@/lib/workspace/issue/issue-row';
import {
  FULL_SKIP_REASONS,
  HIDDEN_SKIP_REASONS,
  ROW_START_LABELS,
  seeNoteOf,
} from '@/lib/workspace/issue/issue-row-menu';
import { ISSUE_START_FAILED, issueStartRefusalOf } from '@/lib/workspace/start/start-refusals';

/** The parts the two front tabs share, before a page places them: in a plain container. */
const MAIN = 'mx-auto flex w-full max-w-4xl flex-col gap-5 px-4 pt-7 pb-16';
const frame = (children: ReactNode) => <main className={MAIN}>{children}</main>;
const list = (children: ReactNode) => (
  <IssueStartsProvider>
    <div className="flex flex-col divide-y overflow-hidden rounded-xl border bg-card">{children}</div>
  </IssueStartsProvider>
);

const PICKS = [
  issue(),
  issue({
    issueId: 'I_2',
    number: 930,
    nameWithOwner: 'tidewave/tide',
    title: 'Dark mode toggle flashes on first load',
    language: 'JS_TS',
    size: 'S',
    labels: ['good first issue', 'ui'],
    forNewcomers: true,
    why: 'a small fix in one component, and the maintainers welcome first pull requests',
  }),
  issue({
    issueId: 'I_3',
    number: 381,
    nameWithOwner: 'oxbow-dev/oxbow',
    title: 'Retry the upload after a 503',
    language: 'GO',
    size: 'L',
    repoRules: { lines: [], manualOnly: false },
  }),
].map(issueRowOfContribute);

const BOTH = { hosted: true, own: true };
/** The hold's end on the row of the issue the person holds (the catalogue's clock is 12:00). */
const HELD_UNTIL = '2026-10-28T12:14:00.000Z';
const LOOKS = { looks: looksToday({ limit: 30, left: 27, base: 25, merged: 1 }), numbers: issueNumbers };

/**
 * Contribute's list as the person sees it: a masked row, the issue they hold (shown by name, "Held until 12:14"
 * beside its "⋯"), and two more by name; the second masked row skipped in its place when `skipped`. Each title opens
 * the issue's page, and the "⋯" is each row's one control.
 */
const contributeRows = (props: Partial<IssueRowProps> = {}, skipped = false) =>
  frame(
    <MaskedList from="contribute" pageFrom="contribute" reads={LOOKS}>
      {list(
        <>
          <MaskedListRow issue={maskedIssues[0]} menu />
          <IssueRow
            issue={{ ...PICKS[0], maskId: 'h4ld9xyz' }}
            side="contribute"
            agents={BOTH}
            heldUntil={HELD_UNTIL}
            timeZone="UTC"
            {...props}
          />
          <IssueRow issue={{ ...PICKS[1], maskId: 'w2n5c8qd' }} side="contribute" agents={BOTH} {...props} />
          <MaskedListRow issue={maskedIssues[1]} menu initialSkipped={skipped} />
          <IssueRow issue={{ ...PICKS[2], maskId: 'z6p1t4re' }} side="contribute" agents={BOTH} {...props} />
        </>,
      )}
    </MaskedList>,
  );

/** The same list where the API gives the class and the score: on masked rows, by name, and by name with no word. */
const scoredRows = () =>
  frame(
    <MaskedList from="contribute" pageFrom="contribute" reads={LOOKS}>
      {list(
        <>
          <MaskedListRow issue={{ ...maskedIssues[0], issueClass: 'SECURITY' }} score={{ value: 71 }} menu />
          <MaskedListRow issue={{ ...maskedIssues[1], issueClass: 'IMPROVEMENT' }} score={{ value: 62 }} menu />
          <IssueRow
            issue={{ ...PICKS[0], maskId: 'h4ld9xyz', issueClass: 'BUG', score: { value: 58 } }}
            side="contribute"
            agents={BOTH}
          />
          <IssueRow
            issue={{ ...PICKS[2], maskId: 'z6p1t4re', issueClass: 'OTHER', score: { value: 40 } }}
            side="contribute"
            agents={BOTH}
          />
        </>,
      )}
    </MaskedList>,
  );

/** The "⋯" of the issue held, open with Skip's reasons: the Starts and "Fix it and teach me" above Skip. */
const FULL_MENU = [
  { label: ROW_START_LABELS.hosted },
  { label: ROW_START_LABELS.own },
  { label: 'Fix it and teach me' },
];
/** The "⋯" of a masked row: "See the full issue", with what it uses of the day. */
const HIDDEN_MENU = [{ label: 'See the full issue', note: seeNoteOf(LOOKS.looks) }];

const refused = (refusal: Parameters<typeof issueStartRefusalOf>[0]['refusal'], patch = {}) =>
  issueStartRefusalOf(
    { attempt: null, started: false, refusal, value: null, holder: null, places: null, until: null, ...patch },
    { capUsd: 2 },
  );

export const WORKSPACE_PART_SCREENS: Screen[] = [
  {
    id: 'issue-row',
    title: 'Issue row',
    area: 'workspace',
    route: '/contribute',
    sources: [
      'components/workspace/masked-issue/issue-row.tsx',
      'components/workspace/masked-issue/issue-row-menu.tsx',
      'components/workspace/masked-issue/masked-list.tsx',
      'components/workspace/masked-issue/masked-issue-row.tsx',
      'components/workspace/masked-issue/issue-score.tsx',
      'components/workspace/start/start-control.tsx',
      'lib/workspace/issue/issue-row.ts',
      'lib/workspace/issue/issue-row-menu.ts',
      'lib/workspace/start/start-refusals.ts',
      'lib/workspace/start/start-action.ts',
    ],
    states: [
      {
        id: 'list',
        title:
          'Contribute: every title opens the issue\'s page; the "⋯" is the row\'s one control; the issue held says until when',
        path: '/contribute',
        height: 760,
        render: () => contributeRows(),
      },
      {
        id: 'scored',
        title:
          "The issue's class in place of its kind, with its score beside it; a class with no word shows the score alone",
        path: '/contribute',
        height: 700,
        render: scoredRows,
      },
      {
        id: 'menu-full',
        title: 'The "⋯" of an issue shown by name: the Starts, Fix it and teach me, then Skip with its reasons',
        path: '/contribute',
        height: 760,
        render: () => OpenRowMenu({ page: contributeRows(), entries: FULL_MENU, reasons: FULL_SKIP_REASONS, top: 179 }),
      },
      {
        id: 'menu-hidden',
        title: 'The "⋯" of a masked issue: see it in full, or skip with two reasons; a skipped row says so in place',
        path: '/contribute',
        height: 760,
        render: () =>
          OpenRowMenu({ page: contributeRows({}, true), entries: HIDDEN_MENU, reasons: HIDDEN_SKIP_REASONS, top: 87 }),
      },
      {
        id: 'refusals',
        title: "A hosted Start refused: the row's sentence and its one next step",
        path: '/contribute',
        height: 1180,
        render: () =>
          frame(
            list(
              [
                refused('AGENT_BUSY', { value: 1, holder: { id: 'A_3', repo: 'acme/widgets', number: 7 } }),
                refused('LIMIT_REACHED', { value: 3 }),
                refused('BUDGET', { until: '2026-11-21T00:00:00.000Z' }),
                refused('CLAIM_PENDING'),
                refused('REPO_UNAVAILABLE'),
                refused('TAKEN'),
                ISSUE_START_FAILED,
              ].map((refusal, index) => (
                <IssueRow
                  key={refusal?.code}
                  issue={{ ...PICKS[0], issueId: `I_${index}` }}
                  side="contribute"
                  agents={{ hosted: true, own: false }}
                  initialRefusal={refusal}
                />
              )),
            ),
          ),
      },
      {
        id: 'phone',
        title: 'Contribute, on a phone',
        path: '/contribute',
        width: 390,
        height: 1240,
        render: () => contributeRows(),
      },
    ],
  },
];

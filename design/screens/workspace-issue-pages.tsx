import type { ReactNode } from 'react';

import type { Screen } from '../registry';
import { Header } from '@/components/layout/header/header';
import { IssuePageScreen, type IssuePageScreenProps } from '@/components/workspace/masked-issue/issue-page-screen';
import { WorkspaceTabsNav } from '@/components/workspace/shell/workspace-tabs-nav';
import {
  fullPage,
  issueNumbers,
  issuePage,
  issueScore,
  looksToday,
  MASKED_NOW,
  maskedIssue,
} from '@/lib/workspace/__fixtures__/masked-issue';
import { PICK_ISSUE_PATHS } from '@/lib/workspace/paths';

/**
 * The page of one issue from Contribute, in each of its states: masked (with "Skip this issue" beside the press, and
 * while another issue is held), then the issue in full with only the strip at the top changing: held, not held now (seen
 * before, or the hold ran out), someone else working on it, gone, and skipped here, "Not for me" turned to the reasons
 * in place.
 */

const PATH = '/my/issues/q7k2m9xa?from=contribute';
const MAIN = 'mx-auto flex w-full max-w-4xl flex-col gap-5 px-4 pt-7 pb-16';
const TABS = ['contribute', 'pull-requests', 'agent', 'settings'] as const;

/** The page as the workspace's layout frames it: the site header, then the tabs. */
const frame = (children: ReactNode) => (
  <>
    <Header />
    <WorkspaceTabsNav tabs={TABS} needsYou={2} />
    <main className={MAIN}>{children}</main>
  </>
);

const OWN = { agents: { own: true, hosted: false }, ownName: 'Claude Code' };
const LOOKS = looksToday({ limit: 30, left: 27, base: 25, merged: 1 });

const draw = (props: Partial<IssuePageScreenProps> & Pick<IssuePageScreenProps, 'page'>) =>
  frame(
    <IssuePageScreen
      from="contribute"
      back={{ href: PICK_ISSUE_PATHS.fix, label: 'Issues' }}
      numbers={issueNumbers}
      now={MASKED_NOW}
      timeZone="UTC"
      start={OWN}
      {...props}
    />,
  );

/** The issue in full, not held now: in the state given, the day not counted (no press is on offer). */
const inFull = (state: 'SEEN' | 'TAKEN' | 'LEFT_POOL' | 'NOT_AVAILABLE') =>
  fullPage({ state, until: null, looks: null });

export const WORKSPACE_ISSUE_PAGE_SCREENS: Screen[] = [
  {
    id: 'issue-page',
    title: 'The page of one issue, from Contribute',
    area: 'workspace',
    route: '/my/issues/[id]',
    sources: [
      'app/(workspace)/my/issues/[id]/page.tsx',
      'components/workspace/masked-issue/issue-page-live.tsx',
      'components/workspace/masked-issue/issue-page-screen.tsx',
      'components/workspace/masked-issue/issue-page-ends.tsx',
      'components/workspace/masked-issue/issue-steps.tsx',
      'components/workspace/masked-issue/issue-score.tsx',
      'components/workspace/masked-issue/give-back.tsx',
      'lib/workspace/issue/masked-issue.ts',
    ],
    states: [
      {
        id: 'masked',
        title: 'Before the press: "See the full issue" with "Skip this issue" beside it, and what the press uses',
        path: PATH,
        height: 760,
        render: () => draw({ page: issuePage({ looks: LOOKS }) }),
      },
      {
        id: 'masked-holding',
        title: 'Before the press, holding another issue: the hold moves here, the other stays in full on the list',
        path: PATH,
        height: 760,
        render: () =>
          draw({ page: issuePage({ looks: LOOKS, holding: { id: 'r3n8p1vd', until: '2026-10-28T12:09:00.000Z' } }) }),
      },
      {
        id: 'held',
        title: 'Held: the strip says until when; reading is step 1, the start step 2, then "Not for me"',
        path: PATH,
        height: 1300,
        render: () => draw({ page: fullPage() }),
      },
      {
        id: 'scored',
        title: "The issue's class in place of its kind, its score beside it, and what the score is made of (closed)",
        path: PATH,
        height: 1340,
        render: () => draw({ page: fullPage({ masked: maskedIssue({ issueClass: 'SECURITY' }), issueScore }) }),
      },
      {
        id: 'not-held',
        title: 'Seen before, or the hold ran out: the same page, the strip says "Not held now"; a start holds it first',
        path: PATH,
        height: 1300,
        render: () => draw({ page: inFull('SEEN') }),
      },
      {
        id: 'taken',
        title: 'Someone else is working on it: still readable, no start; it can be skipped',
        path: PATH,
        height: 900,
        render: () => draw({ page: inFull('TAKEN') }),
      },
      {
        id: 'gone',
        title: 'No longer open for a fix: the issue stays readable, with nothing to start or skip',
        path: PATH,
        height: 760,
        render: () => draw({ page: inFull('LEFT_POOL') }),
      },
      {
        id: 'skipped',
        title: 'Skipped here: the strip says so, and "Not for me" turns to the reasons and the note in place',
        path: PATH,
        height: 1180,
        render: () => draw({ page: inFull('NOT_AVAILABLE'), skipped: 'full' }),
      },
    ],
  },
];

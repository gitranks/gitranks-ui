import type { ReactNode } from 'react';

import type { Screen } from '../registry';
import { Header } from '@/components/layout/header/header';
import { AgentConnectView } from '@/components/workspace/agent/agent-connect-view';
import { IssuePageScreen, type IssuePageScreenProps } from '@/components/workspace/masked-issue/issue-page-screen';
import { WorkspaceTabsNav } from '@/components/workspace/shell/workspace-tabs-nav';
import { fullPage, issueNumbers, issuePage, MASKED_NOW } from '@/lib/workspace/__fixtures__/masked-issue';
import { issueLessonLineOf } from '@/lib/workspace/issue/issue-page-learn';
import { ISSUE_SETUP_LINES } from '@/lib/workspace/issue/issue-page-signs';
import { issuePageHrefOf } from '@/lib/workspace/issue/masked-issue';
import { MCP_CLIENTS_WITH_VS_CODE } from '@/lib/workspace/mcp/clients';
import { PICK_ISSUE_PATHS } from '@/lib/workspace/paths';

/**
 * The page of one issue from Learn, with Learn's parts: the lesson and why, an issue kept for learners with no "How"
 * step, the line of the started state, and VS Code among the agents to connect. Then the same issue kept for learners
 * as Contribute's page says it: one line in place of the press, the way to it in Learn for a person who uses Learn,
 * and the line in place of the plain end of a refused press. Then the page without the sign the fix needs: one button
 * into the onboarding and its line, from Contribute and from Learn, and Learn's form without "Just fix it" for a person
 * without the Contribute sign. Held back from the export (`exported: false`): the export is at its file limit.
 */

const PATH = '/my/issues/q7k2m9xa?from=learn';
const CONTRIBUTE_PATH = '/my/issues/q7k2m9xa?from=contribute';
const MAIN = 'mx-auto flex w-full max-w-4xl flex-col gap-5 px-4 pt-7 pb-16';
const TABS = ['contribute', 'pull-requests', 'agent', 'settings'] as const;
const noop = () => {};

const LESSON = { slug: 'a-queue-first-in-first-out', title: 'A queue: first in, first out' };
const teaches = issueLessonLineOf({ lesson: LESSON, why: 'TEACHES_NEW' });
const uses = issueLessonLineOf({ lesson: LESSON, why: 'USES_LEARNED' });

/** The page as the workspace's layout frames it: the site header, then the tabs. */
const frame = (children: ReactNode) => (
  <>
    <Header />
    <WorkspaceTabsNav tabs={TABS} needsYou={2} />
    <main className={MAIN}>{children}</main>
  </>
);

const OWN = { agents: { own: true, hosted: false }, ownName: 'Claude Code' };

const draw = (props: Partial<IssuePageScreenProps> & Pick<IssuePageScreenProps, 'page'>) =>
  frame(
    <IssuePageScreen
      from="learn"
      back={{ href: PICK_ISSUE_PATHS.learn, label: 'Issues' }}
      numbers={issueNumbers}
      now={MASKED_NOW}
      timeZone="UTC"
      start={OWN}
      {...props}
    />,
  );

/** The connect steps with VS Code picked: its own MCP file, signing in with GitHub. */
const vsCodeConnect = (
  <AgentConnectView
    embedded
    signIn
    client="vscode"
    clients={MCP_CLIENTS_WITH_VS_CODE}
    onClient={noop}
    stage="none"
    shown={null}
    os="mac"
    detectedOs="mac"
    onOs={noop}
    onCreate={noop}
    onAdded={noop}
    onReopen={noop}
    onReplace={noop}
  />
);

const STARTED_PAGE = issuePage({ state: 'STARTED', startPath: '/my/pull-requests/acme/notebook/1290' });

/** The same issue's page from Learn, for "Open it in Learn". */
const LEARN_HREF = issuePageHrefOf('q7k2m9xa', 'learn');
/** Kept for learners until 14:30, two and a half hours after the catalogue's clock. */
const KEPT_FOR_NOW = { until: '2026-10-28T14:30:00.000Z' };

/** The page from Contribute, for an issue kept for learners. */
const drawKept = (props: Partial<IssuePageScreenProps> & Pick<IssuePageScreenProps, 'page'>) =>
  draw({ from: 'contribute', back: { href: PICK_ISSUE_PATHS.fix, label: 'Issues' }, lesson: null, ...props });

export const WORKSPACE_ISSUE_LEARN_SCREENS: Screen[] = [
  {
    id: 'issue-page-learn',
    title: 'The page of one issue, from Learn, and kept for learners from Contribute',
    area: 'workspace',
    route: '/my/issues/[id]',
    exported: false,
    sources: [
      'app/(workspace)/my/issues/[id]/page.tsx',
      'components/workspace/masked-issue/issue-page-live.tsx',
      'components/workspace/masked-issue/issue-page-screen.tsx',
      'components/workspace/masked-issue/issue-start-form.tsx',
      'components/workspace/agent/agent-connect-view.tsx',
      'components/workspace/agent/agent-picker.tsx',
      'components/workspace/agent/connect-token-step.tsx',
      'components/workspace/agent/connect-sign-in-step.tsx',
      'components/workspace/agent/connect-hello-step.tsx',
      'lib/workspace/issue/issue-page-learn.ts',
      'lib/workspace/issue/issue-page-learn.data.ts',
      'lib/workspace/issue/issue-page-kept.ts',
      'lib/workspace/issue/issue-page-kept.data.ts',
      'lib/workspace/issue/issue-page-signs.ts',
      'lib/workspace/issue/extended-look.ts',
    ],
    states: [
      {
        id: 'masked-lesson',
        title: 'Before the press: the masked card says the lesson it teaches, new for you',
        path: PATH,
        height: 760,
        render: () => draw({ page: issuePage(), lesson: teaches }),
      },
      {
        id: 'full-lesson',
        title: 'After the press: reading the issue is the main step, the start waits as step 2',
        path: PATH,
        height: 1240,
        render: () => draw({ page: fullPage(), lesson: uses }),
      },
      {
        id: 'full-read',
        title: 'The issue opened on GitHub: step 1 says when, and the start is the main step',
        path: PATH,
        height: 1240,
        render: () => draw({ page: fullPage(), lesson: uses, readAt: '2026-10-28T11:58:00.000Z' }),
      },
      {
        id: 'learn-only',
        title: 'An issue kept for learners: no "How" step, the walkthrough always on',
        path: PATH,
        height: 1080,
        render: () => draw({ page: fullPage(), lesson: teaches, learnOnly: true }),
      },
      {
        id: 'connect-vs-code',
        title: 'No agent connected yet: VS Code is one of the agents to pick',
        path: PATH,
        height: 1600,
        render: () =>
          draw({
            page: fullPage(),
            lesson: teaches,
            start: { agents: { own: false, hosted: false }, connect: vsCodeConnect },
          }),
      },
      {
        id: 'started',
        title: 'Started: one line says who started it, when, and with the walkthrough',
        path: PATH,
        height: 560,
        render: () =>
          draw({
            page: STARTED_PAGE,
            started: { agent: 'Claude Code', at: '2026-10-28T11:48:00.000Z', walkthrough: true },
          }),
      },
      {
        id: 'kept-for-learners',
        title: 'From Contribute, kept for learners: one line in place of the press, and the way to it in Learn',
        path: CONTRIBUTE_PATH,
        height: 720,
        render: () => drawKept({ page: issuePage(), kept: { until: null }, learnHref: LEARN_HREF }),
      },
      {
        id: 'kept-for-now',
        title: 'From Contribute, kept for learners for now: when it opens to Contribute, for a person without Learn',
        path: CONTRIBUTE_PATH,
        height: 680,
        render: () => drawKept({ page: issuePage(), kept: KEPT_FOR_NOW }),
      },
      {
        id: 'kept-refused',
        title: 'From Contribute, a press refused as kept for learners: the line in place of the plain end',
        path: CONTRIBUTE_PATH,
        height: 420,
        render: () =>
          drawKept({
            page: issuePage({ state: 'NOT_AVAILABLE' }),
            kept: KEPT_FOR_NOW,
            learnHref: LEARN_HREF,
            keptOnRefusal: true,
          }),
      },
      {
        id: 'setup-contribute',
        title: 'Without the Contribute sign, from Contribute: one button into its setup, and the way back here',
        path: CONTRIBUTE_PATH,
        height: 1000,
        render: () =>
          drawKept({
            page: fullPage(),
            setup: { line: ISSUE_SETUP_LINES.contribute, onPress: noop },
          }),
      },
      {
        id: 'setup-learn',
        title: "Without the Learn sign, from Learn: one button into Learn's setup, and the way back here",
        path: PATH,
        height: 1000,
        render: () =>
          draw({ page: fullPage(), lesson: teaches, setup: { line: ISSUE_SETUP_LINES.learn, onPress: noop } }),
      },
      {
        id: 'learn-without-contribute-sign',
        title: 'From Learn without the Contribute sign: no "Just fix it", the fix comes with its walkthrough',
        path: PATH,
        height: 1040,
        render: () => draw({ page: fullPage(), lesson: uses, start: { ...OWN, justFix: false } }),
      },
    ],
  },
];

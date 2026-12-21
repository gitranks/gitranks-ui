import type { Screen } from '../registry';
import { frame } from './contribute-frames';
import { type ContributeTabData, ContributeTabScreen } from '@/app/(workspace)/contribute/components/contribute-tab';
import { FairUseAnswerScreen } from '@/app/(workspace)/contribute/components/fair-use-answer';
import {
  agentRead,
  homeRead,
  mergedRead,
  NEWEST_MERGED,
  needsYouRow,
} from '@/lib/contribute/__fixtures__/wave-4-parts';
import { activityOf, runOf } from '@/lib/workspace/__fixtures__/agent-runs';
import { issue } from '@/lib/workspace/__fixtures__/contribute-overview';
import { mcpToken, NOW, views } from '@/lib/workspace/__fixtures__/contribute-views';
import {
  answeredNotice,
  blockNotice,
  fairUse,
  fairUseBlocked,
  fairUseNotice,
  rulesBanner,
  warningNotice,
} from '@/lib/workspace/__fixtures__/fair-use';
import { issueNumbers, looksToday, maskedIssues } from '@/lib/workspace/__fixtures__/masked-issue';
import type { ContributeIssuePage, ContributeView } from '@/lib/workspace/contribute.types';
import type { ContributeActivityFieldsFragment } from '@/lib/workspace/graphql/activity.generated';
import type { ContributeFairUseNoticeFieldsFragment } from '@/lib/workspace/graphql/fair-use.generated';

/** A key and a live token the agent has called with: both ways connected. */
const both: ContributeView = {
  ...views.active,
  ownAgent: { paths: { hosted: true, mcp: true }, tokens: [mcpToken({ lastUsedAt: '2026-10-28T09:00:00.000Z' })] },
};

/** The issues for the person as the list shows them now: masked rows, and one of a project they named. */
const masked = (id: string, at: number) => {
  const shown = maskedIssues[at % maskedIssues.length];
  return issue({ issueId: `mask:${id}`, number: at + 100, rank: at + 1, masked: { ...shown, id } });
};
const homeIssues: ContributeIssuePage = {
  items: [
    masked('q7k2m9xa', 0),
    masked('r3n8p1vd', 1),
    issue({ issueId: 'I_named', rank: 3, title: 'A span that ends at the end of the file panics' }),
    masked('t5w0c4hy', 2),
    masked('u8b2k6zr', 1),
  ],
  next: null,
  total: 5,
  computedAt: '2026-10-28T11:00:00.000Z',
};
const LOOKS = { looks: looksToday({ limit: 30, left: 27, base: 25, merged: 1 }), numbers: issueNumbers };

/** The person's own agent at work on one issue. */
const ownRun = runOf({
  attemptId: 'att_own',
  runner: 'MCP',
  spendUsd: null,
  budgetUsd: null,
  nameWithOwner: 'quill-rs/quill',
  number: 1204,
  title: 'Panic when the config file is empty',
  label: 'Working',
});

/** Contribute home as its page reads it: both ways connected, the issues for the person, nothing paused. */
const home = (patch: Partial<ContributeTabData> = {}, activity: ContributeActivityFieldsFragment = activityOf()) =>
  frame(
    <ContributeTabScreen
      view={both}
      agents={{ hosted: true, own: true }}
      home={homeRead({ agent: agentRead({ key: true, runs: activity.runs }) })}
      activity={activity}
      page={homeIssues}
      counts={{ prBound: 1 }}
      masked={LOOKS}
      now={NOW}
      {...patch}
    />,
    activity,
  );

/** A day: a pull request needs the person, their agent is at work, seven merged. */
const DAY = homeRead({
  needsYou: [needsYouRow(), needsYouRow({ since: '2026-11-25T09:00:00Z', issueNumber: 9 })],
  agent: agentRead({ key: true, runs: [ownRun] }),
  merged: mergedRead({ merged: 7, reposHelped: 6, newest: NEWEST_MERGED }),
});
const DAY_ACTIVITY = activityOf(ownRun);

/** A message's answer page, as the workspace's layout frames it. */
const answerPage = (notice: ContributeFairUseNoticeFieldsFragment) =>
  frame(
    <main className="mx-auto flex w-full max-w-3xl flex-col px-4 pt-8 pb-16">
      <FairUseAnswerScreen notice={notice} byEmail />
    </main>,
  );

export const CONTRIBUTE_HOME_SCREEN: Screen = {
  id: 'contribute-home',
  title: 'Contribute home',
  area: 'contribute',
  route: '/contribute',
  sources: [
    'app/(workspace)/contribute/page.tsx',
    'app/(workspace)/contribute/components/contribute-tab.tsx',
    'app/(workspace)/contribute/components/contribute-tab-view.tsx',
    'components/contribute/agent-prompt-card.tsx',
    'app/(workspace)/contribute/components/home-boxes.tsx',
    'app/(workspace)/contribute/components/issue-list.tsx',
    'components/workspace/ui/home-box.tsx',
    'components/workspace/masked-issue/masked-list.tsx',
    'lib/contribute/home-boxes.ts',
    'lib/contribute/home-read.ts',
  ],
  states: [
    {
      id: 'day',
      title: 'A day: a pull request needs you (lit), your agent at work, merged; the issues for you',
      path: '/contribute',
      height: 1600,
      render: () => home({ home: DAY }, DAY_ACTIVITY),
    },
    {
      id: 'first-day',
      title: 'The first day: the three boxes say what will happen, the first one lit',
      path: '/contribute',
      height: 1600,
      render: () => home({ home: homeRead({ firstDay: true, agent: agentRead({ key: true }) }) }),
    },
    {
      id: 'first-day-own',
      title: 'The first day with your own agent: box 1 asks it for an issue, the prompt under the boxes',
      path: '/contribute',
      height: 1700,
      render: () => home({ home: homeRead({ firstDay: true }) }),
    },
    {
      id: 'first-picks',
      title: 'The first issues are being picked',
      path: '/contribute',
      height: 1000,
      render: () =>
        home({
          home: homeRead({ firstDay: true, agent: agentRead({ key: true }) }),
          page: { items: [], next: null, total: 0, computedAt: null },
        }),
    },
    {
      id: 'nothing-fits',
      title: 'No open issue fits what you work on',
      path: '/contribute',
      height: 1000,
      render: () => home({ page: { items: [], next: null, total: 0, computedAt: '2026-10-28T11:00:00.000Z' } }),
    },
    {
      id: 'used',
      title: "The day's full issues are used: no short line, each row says when more come",
      path: '/contribute',
      height: 1500,
      render: () => home({ masked: { ...LOOKS, looks: looksToday({ limit: 30, left: 0, base: 25, merged: 1 }) } }),
    },
    {
      id: 'limit',
      title: 'Too many pull requests wait: the notice between the lines and the list',
      path: '/contribute',
      height: 1650,
      render: () => home({ counts: { prBound: 3 } }),
    },
    {
      id: 'held',
      title: 'The account is held: no issues, no Start',
      path: '/contribute',
      height: 1000,
      render: () => home({ view: views.suspended }),
    },
    {
      id: 'rules-banner',
      title: 'The Terms banner for people who connected an agent before the rule',
      path: '/contribute',
      height: 1750,
      render: () => home({ fairUse: fairUse({ rulesBanner }) }),
    },
    {
      id: 'fair-use-message',
      title: 'A message after a pull request opened outside GitRanks: Answer, the Terms, a close button',
      path: '/contribute',
      height: 1800,
      render: () => home({ fairUse: fairUse({ notices: [fairUseNotice()] }) }),
    },
    {
      id: 'fair-use-blocked',
      title: 'Blocked by a fair-use rule: the block’s message, which cannot be closed; no issues',
      path: '/contribute',
      height: 1100,
      render: () =>
        home({ view: fairUseBlocked, page: null, fairUse: fairUse({ notices: [blockNotice], block: blockNotice }) }),
    },
    {
      id: 'phone',
      title: 'A day, on a phone: the boxes one under the other',
      path: '/contribute',
      width: 390,
      height: 3000,
      render: () => home({ home: DAY }, DAY_ACTIVITY),
    },
  ],
};

export const CONTRIBUTE_ANSWER_SCREEN: Screen = {
  id: 'contribute-answer',
  title: 'A message from GitRanks: the answer page',
  area: 'contribute',
  route: '/contribute/answer/[noticeId]',
  sources: [
    'app/(workspace)/contribute/answer/[noticeId]/page.tsx',
    'app/(workspace)/contribute/components/fair-use-answer.tsx',
    'components/workspace/fair-use/fair-use-message.tsx',
    'lib/workspace/fair-use/fair-use.ts',
  ],
  states: [
    {
      id: 'open',
      title: 'Opened from the email, the banner or the agent: the message, its choices and a comment',
      path: '/contribute/answer/583231-outsidePr-1-1',
      height: 1250,
      render: () => answerPage(fairUseNotice()),
    },
    {
      id: 'sent',
      title: 'Sent: the form turns into the answer in the same place; the message stays',
      path: '/contribute/answer/583231-outsidePr-1-1',
      height: 1250,
      render: () => answerPage(answeredNotice),
    },
    {
      id: 'warning',
      title: 'The warning: no choices, a comment only',
      path: '/contribute/answer/583231-outsidePr-2-1',
      height: 1050,
      render: () => answerPage(warningNotice),
    },
    {
      id: 'blocked',
      title: 'Blocked: a comment only',
      path: '/contribute/answer/583231-outsidePr-3-1',
      height: 1050,
      render: () => answerPage(blockNotice),
    },
  ],
};

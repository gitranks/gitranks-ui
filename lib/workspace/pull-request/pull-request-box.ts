import { BLOCKED_WALKTHROUGH_WORDS, type WalkthroughSendBack } from './blocked-walkthrough';
import { type BoxEnding, NOTHING_SENT, sentenceOf } from './pull-request-ending';
import { type OnlyYouWords, onlyYouUrlOf, onlyYouWordsOf } from './pull-request-only-you';
import type { PullRequestPage } from './pull-request-page.types';
import {
  answeredRoundsOf,
  boxRoundOf,
  repliesSentOf,
  roundAskTitleOf,
  roundOf,
  sendRoundLabelOf,
  startsRounds,
} from './pull-request-rounds';
import { count, dayAfter, listOf } from './pull-request-words';
import { githubUrlOf } from '@/lib/workspace/session/attempt-format';
import type { PullRequestOutcome } from '@/types/generated/graphql';

/** The words of the box on a pull request's page: its title, its text and its actions, in each state. */

/** What the box offers: a link the page gives, a press the page hears, or GitHub's page in a new tab. */
export type BoxActionId =
  | 'walkthrough'
  | 'approve'
  | 'lessonQuestions'
  | 'lessonIssues'
  | 'course'
  | 'similar'
  | 'issues'
  | 'startRound'
  | 'sendRound'
  | 'sendBack'
  | 'retry'
  | 'veto'
  | 'onlyYou'
  | 'onlyYouAlt'
  | 'github';

export type BoxAction = { id: BoxActionId; label: string; url?: string | null };

/**
 * The box: its title, a line under it, an optional quiet note in the actions' place, and its actions, the first one the
 * main action. `prompt`: the round's prompt to copy, in the actions' place. `quiet`: an end without a merge, drawn
 * grey and dashed.
 */
export type BoxWords = {
  title: string;
  text: string;
  /** A link at the end of the text: the pull request on GitHub. */
  textLink?: { label: string; url: string } | null;
  note?: string | null;
  prompt?: string | null;
  actions: BoxAction[];
  quiet: boolean;
};

/** The parts of opening a pull request, in plain words. */
export const OPENING_STEPS = [
  'waiting for its turn',
  'copying the project',
  'bringing it up to date',
  'sending your change to GitHub',
  'opening the pull request',
] as const;

/** "Step 3 of 5 · bringing it up to date"; the step held to 1 to 5. */
export function openingStepOf(step: number | null): { step: number; of: number; line: string } {
  const of = OPENING_STEPS.length;
  const at = Math.min(of, Math.max(1, Math.round(step ?? 1)));
  return { step: at, of, line: `Step ${at} of ${of} · ${OPENING_STEPS[at - 1]}` };
}

/** One line under the box about what became of the pull request. */
export const OUTCOME_WORDS: Record<PullRequestOutcome, string> = {
  SILENT: 'The maintainers have not answered for a while. That happens often, and it needs nothing from you.',
  REPO_OUT: 'This project asked GitRanks to stop: we post nothing more here. You can go on by hand on GitHub.',
};

/** A link to the pull request on GitHub, only when the address is GitHub's own. */
const githubLinkOf = (url: string | null, label: string) => {
  const safe = githubUrlOf(url);
  return safe ? { label, url: safe } : null;
};

/** Who works: the agent's name when the page knows it, the hosted agent, or "your agent". */
export const agentOf = (page: Pick<PullRequestPage, 'hosted'>, agent: string | null | undefined) =>
  agent?.trim() || (page.hosted ? 'The hosted agent' : 'Your agent');

const NOTHING_NEEDED = 'Nothing is needed from you. This page moves on by itself.';

/** The ways on after a pull request opened or merged: the lesson's, or a similar issue's. */
function waysOn(page: Pick<PullRequestPage, 'made' | 'lesson' | 'lessonToAsk'>): BoxAction[] {
  if (page.made === 'LEARN' && page.lesson) {
    return [
      ...(page.lessonToAsk ? [{ id: 'lessonQuestions' as const, label: 'Learn the lesson it used' }] : []),
      { id: 'lessonIssues', label: 'Another issue on this lesson' },
      { id: 'course', label: 'Back to your course' },
    ];
  }
  return [
    { id: 'similar', label: 'Fix a similar issue' },
    { id: 'issues', label: 'Back to Issues' },
  ];
}

/**
 * The box's words for the page's state. `agent`: the agent's name when known ("Claude Code"); `stoppedAtLimit`: a
 * hosted round stopped at the person's limit; `walkthroughBlocked`: a walkthrough of an older version that waits for
 * another pass by the person's agent, with its reason line; `proof`: where the proof a bot asks for stands; `reason`: why
 * the change waits for the person's approval. The part leaves out an action the page gives it no link or press for.
 */
export function boxOf(
  page: PullRequestPage,
  {
    agent,
    now,
    stoppedAtLimit = false,
    walkthroughBlocked = null,
    ending = null,
    proof = null,
    reason = null,
  }: {
    agent?: string | null;
    now: Date;
    stoppedAtLimit?: boolean;
    walkthroughBlocked?: { reason: string | null; sendBack?: WalkthroughSendBack } | null;
    ending?: BoxEnding | null;
    proof?: Partial<OnlyYouWords> | null;
    reason?: string | null;
  },
): BoxWords {
  const who = agentOf(page, agent);
  const learn = page.made === 'LEARN';
  const round = roundOf(page);
  const n = boxRoundOf(page);
  const card = page.walkthrough;
  const base = { quiet: false, actions: [] as BoxAction[] };
  switch (page.box) {
    case 'FIXING':
      return {
        ...base,
        title: `${who} is fixing the issue`,
        text: learn
          ? 'When the fix is ready, it writes a few questions about it: the walkthrough.'
          : 'When the change is ready, you read it and send the pull request.',
        note: page.hosted
          ? NOTHING_NEEDED
          : `Nothing is needed from you. You can close this page: your agent tells you when the ${learn ? 'walkthrough' : 'change'} is ready.`,
      };
    case 'WRITING_WALKTHROUGH':
      return {
        ...base,
        title: `The fix is ready. ${who} is writing its walkthrough`,
        text: 'The walkthrough is a few questions about this change. It usually takes a minute or two.',
        note: NOTHING_NEEDED,
      };
    case 'REWRITING_WALKTHROUGH':
      return {
        ...base,
        title: `${who} is rewriting the walkthrough`,
        text: 'It was sent back, so you never see a question with a mistake in it. It usually takes a minute or two.',
        note: NOTHING_NEEDED,
      };
    case 'WALKTHROUGH': {
      if (walkthroughBlocked) {
        // Only what is true: the send-back when one is left, else why not.
        const sendBack = walkthroughBlocked.sendBack ?? 'yes';
        const what =
          sendBack === 'yes'
            ? BLOCKED_WALKTHROUGH_WORDS.text
            : sendBack === 'none-left'
              ? BLOCKED_WALKTHROUGH_WORDS.noneLeftText
              : BLOCKED_WALKTHROUGH_WORDS.noSendBackText;
        return {
          ...base,
          title: BLOCKED_WALKTHROUGH_WORDS.line,
          text: walkthroughBlocked.reason ? `${walkthroughBlocked.reason} ${what}` : what,
          actions: sendBack === 'yes' ? [{ id: 'sendBack', label: BLOCKED_WALKTHROUGH_WORDS.button }] : [],
        };
      }
      const questions = card?.questions ? count(card.questions, 'question') : 'the questions';
      const after = 'After them, the pull request is yours to approve.';
      const text = card?.answered
        ? `You answered ${card.answered} of ${card.questions}. ${after}`
        : `They are about this change only. ${after}`;
      return {
        ...base,
        title: `Answer ${questions} about the fix`,
        text,
        actions: [{ id: 'walkthrough', label: card?.answered ? 'Continue the walkthrough' : 'Start the walkthrough' }],
      };
    }
    case 'APPROVE': {
      const passed = learn && card?.passedAt ? `You finished the walkthrough${dayAfter(card.passedAt, now)}. ` : '';
      const words: BoxWords = {
        ...base,
        title: 'Read the change and open the pull request',
        text: `${passed}${reason ? `${reason} ` : ''}Nothing has reached GitHub yet: the pull request opens in your name when you send it.`,
        actions: [{ id: 'approve', label: 'Write the pull request' }],
      };
      if (ending?.kind === 'bounced') {
        return {
          ...words,
          title: 'Your last send did not open the pull request',
          text: `${ending.text} Nothing reached GitHub, and your text is kept.`,
          actions: [{ id: 'approve', label: 'Send it again' }],
        };
      }
      return words;
    }
    case 'OPENING':
      return {
        ...base,
        title: 'Opening your pull request',
        text: 'You can stay or leave: this page moves on by itself.',
        // Only while autopilot is about to send it: the page gives the press then.
        actions: [{ id: 'veto', label: 'Don’t send it' }],
      };
    case 'OPEN':
      return {
        ...base,
        title: 'Your pull request is open',
        text: 'Now the maintainers read it. We keep reading the pull request and bring you back when something needs you.',
        actions: waysOn(page),
      };
    case 'ONLY_YOU': {
      const item = page.onlyYou[0];
      if (!item) {
        return { ...base, title: 'Only you can do this', text: 'Something on the pull request waits for you.' };
      }
      const words = onlyYouWordsOf(item, proof);
      return {
        ...base,
        title: words.title,
        text: words.text ?? item.text,
        note: words.note,
        actions: [
          ...(words.action
            ? [{ id: 'onlyYou' as const, label: words.action, url: words.external ? onlyYouUrlOf(item) : null }]
            : []),
          ...(words.alt ? [{ id: 'onlyYouAlt' as const, label: words.alt, url: null }] : []),
        ],
      };
    }
    case 'ROUND_WAITING': {
      const starts = startsRounds(page);
      return {
        ...base,
        title: round ? roundAskTitleOf(round) : `Round ${n} has something to answer`,
        text: starts
          ? 'Your agent reads them, changes the code and drafts the replies. Nothing is sent before you approve the round.'
          : `Paste this in ${agent?.trim() || 'your agent'}. Your agent changes the code and drafts the replies; nothing is sent before you approve the round.`,
        prompt: starts ? null : (round?.prompt ?? null),
        actions: starts ? [{ id: 'startRound', label: `Start round ${n}` }] : [],
      };
    }
    case 'ROUND_WORKING':
      return {
        ...base,
        title: `${who} is working on round ${n}`,
        text: 'It changes the code and drafts the replies. Nothing is sent before you approve the round.',
        note: NOTHING_NEEDED,
      };
    case 'ROUND_READY': {
      const commits = round?.commits ?? 0;
      const drafted = round?.replies.length ?? 0;
      const left = drafted - (round ? repliesSentOf(round) : 0);
      const did = listOf(
        [
          commits ? `made ${count(commits, 'commit')}` : '',
          drafted ? `drafted ${count(drafted, 'reply', 'replies')}` : '',
        ].filter(Boolean),
      );
      return {
        ...base,
        title: `Round ${n} is ready: read it, then send it`,
        text: `Your agent ${did || 'finished'}${left ? `, and you left ${left} out` : ''}. Open the round to read it, edit a reply or leave one out. Nothing has reached GitHub yet.`,
        actions: [
          { id: 'sendRound', label: round ? sendRoundLabelOf(round) : `Send round ${n}` },
          { id: 'sendBack', label: 'Send it back to your agent' },
        ],
      };
    }
    case 'WITH_MAINTAINERS': {
      const sent = page.rounds.filter((each) => each.state === 'SENT').sort((a, b) => b.n - a.n)[0];
      // Learn's ways on while the maintainers read: the lesson's, each shown when the page gives its address.
      const ways: BoxAction[] =
        learn && page.lesson
          ? [
              { id: 'lessonQuestions', label: 'Learn the lesson it used' },
              { id: 'lessonIssues', label: 'Another issue on this lesson' },
              { id: 'course', label: 'Back to your course' },
            ]
          : [];
      const words: BoxWords = sent
        ? {
            ...base,
            title: `Round ${sent.n} is sent. Waiting for the maintainers`,
            text: `Your agent’s answer went to the same pull request${dayAfter(sent.sentAt, now)}. We keep reading it and bring you back when something needs you.`,
            note: 'Nothing is needed from you.',
          }
        : {
            ...base,
            title: 'Waiting for the maintainers',
            text: 'We keep reading the pull request and bring you back when something needs you.',
            note: 'Nothing is needed from you.',
          };
      return { ...words, actions: ways };
    }
    case 'MERGED': {
      const answered = answeredRoundsOf(page);
      const after = answered > 1 ? ` after ${answered} rounds` : '';
      return {
        ...base,
        title: `Merged${after}. Your code is in ${page.repo}`,
        text: learn
          ? 'It counts toward your contribution stars, and the walkthrough of this fix is public.'
          : 'It counts toward your contribution stars.',
        actions: waysOn(page),
      };
    }
    case 'CLOSED':
      return {
        ...base,
        quiet: true,
        title: 'Closed without merging',
        text:
          learn && card?.passedAt
            ? 'The pull request was closed without a merge. The walkthrough you finished stays in your progress.'
            : 'The pull request was closed without a merge.',
        textLink: githubLinkOf(page.url, 'See it on GitHub'),
        actions: [{ id: 'issues', label: 'Back to Issues' }],
      };
    case 'STOPPED':
      if (page.number !== null && stoppedAtLimit) {
        return {
          ...base,
          quiet: true,
          title: `Round ${n} stopped at your limit`,
          text: 'Nothing from this round reached GitHub. Try it again, or finish it by hand on the pull request.',
          actions: [
            { id: 'retry', label: 'Try again' },
            { id: 'github', label: 'Finish it by hand on GitHub', url: githubUrlOf(page.url) },
          ],
        };
      }
      return page.number !== null
        ? {
            ...base,
            quiet: true,
            title: 'GitRanks work on this pull request stopped',
            text: 'Your agent will not start another round here, and we post nothing more. The pull request stays open: you can go on by hand on GitHub.',
            textLink: githubLinkOf(page.url, 'Open it on GitHub'),
            actions: [{ id: 'issues', label: 'Back to Issues' }],
          }
        : ending?.kind === 'submit_failed'
          ? {
              ...base,
              quiet: true,
              title: 'The pull request could not be opened',
              text: ending.text,
              actions: [{ id: 'issues', label: 'Back to Issues' }],
            }
          : ending?.kind === 'no_go'
            ? {
                ...base,
                quiet: true,
                title: `${page.hosted ? 'The hosted agent' : 'The agent'} decided not to fix this issue`,
                text: `Its reason: ${sentenceOf(ending.text)} ${NOTHING_SENT}`,
                actions: [
                  { id: 'issues', label: 'Back to Issues' },
                  { id: 'retry', label: 'Try again' },
                ],
              }
            : {
                ...base,
                quiet: true,
                title: `${page.hosted ? 'The hosted agent' : 'The agent'} stopped before a pull request`,
                text: ending?.kind === 'stopped' ? `${ending.text} ${NOTHING_SENT}` : NOTHING_SENT,
                actions: [
                  { id: 'retry', label: 'Try again' },
                  { id: 'issues', label: 'Back to Issues' },
                ],
              };
    case 'DISCARDED':
      if (ending?.kind === 'expired') {
        return {
          ...base,
          quiet: true,
          title: 'The review ended before the pull request was sent',
          text: `${ending.text} Nothing reached GitHub, and the issue went back to the pool.`,
          actions: [{ id: 'issues', label: 'Back to Issues' }],
        };
      }
      return {
        ...base,
        quiet: true,
        title: 'You discarded this fix',
        text: 'Nothing reached GitHub. The issue went back to the pool.',
        actions: [{ id: 'issues', label: 'Back to Issues' }],
      };
    default:
      return { ...base, title: 'Your pull request', text: 'This page moves on by itself.' };
  }
}

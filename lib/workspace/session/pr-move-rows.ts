import { githubUrlOf } from './attempt-format';
import {
  clearsAllOf,
  PR_SIGNAL_KINDS,
  repoOutReasonOf,
  repoOutTextOf,
  repoSaidNoOf,
  silentTextOf,
} from './follow-up-format';
import { replyRowOf } from './needs-you-replies';
import { isToApprove } from './one-comment';
import {
  agreementOf,
  botVerdictOf,
  clipped,
  draftsTo,
  nextRunOf,
  orgOf,
  pushDetailOf,
  ruleSource,
  runOutcomeOf,
} from './pr-move-words';
import type { Candidate, NeedsYouAction, NeedsYouSecondary, PrContext } from './pr-moves.types';
import { proofCandidateOf } from './pr-moves-proof';
import { timeOrInfinity } from '@/lib/text/time';
import { endSentence, pluralRawOrS } from '@/lib/text/words';
import type { ContributePrSignal } from '@/lib/workspace/contribute.types';
import { pullRequestByAttemptPath } from '@/lib/workspace/paths';
import { httpsOnly } from '@/lib/workspace/pull-request/pr-conventions';
import { proofStageOf, proofTellsBlock, proofWaits } from '@/lib/workspace/pull-request/proof';
import type { ContributePrSignalKind } from '@/types/generated/graphql';

/**
 * One function per reason a pull request can wait on the user: its row, or null when it does not wait for that. Each
 * reads the pull request once read (`readOf`). `pr-moves.ts` holds their order. Pure.
 */

/** The pull request as the rows read it: its signals by kind, and the buttons they share. */
export type PrRead = PrContext & {
  signals: ContributePrSignal[];
  first: (kind: ContributePrSignalKind) => ContributePrSignal | undefined;
  number: number;
  prUrl: string | null;
  /** The next run's number. */
  run: number;
  /** A pull request the user opened by hand takes no run: what a run would do is theirs, on GitHub. */
  byHand: boolean;
  /** Nor does one in a repo that said no to AI-made PRs: what a run would do is the user's, on GitHub. */
  noRun: boolean;
  handled: (label: string, kinds: ContributePrSignalKind[]) => NeedsYouSecondary;
  onGithub: (label: string) => NeedsYouAction;
  toNext: (label: string) => NeedsYouAction;
};

export type Row = (read: PrRead) => Candidate | null;

const KNOWN_KINDS = new Set<string>(PR_SIGNAL_KINDS);

export function readOf(context: PrContext): PrRead {
  const { pr } = context;
  const signals = pr.needsYou?.signals ?? [];
  const number = pr.pullRequest.number;
  const prUrl = githubUrlOf(pr.pullRequest.url);
  const next = pullRequestByAttemptPath(pr.attemptId, { query: { session: 'next' } });
  const byHand = pr.openedBy === 'HAND';
  const held = signals.map(({ kind }) => kind);
  return {
    ...context,
    signals,
    first: (kind) => signals.find((signal) => signal.kind === kind),
    number,
    prUrl,
    run: nextRunOf(pr),
    byHand,
    noRun: byHand || repoSaidNoOf(signals),
    handled: (label, kinds) => ({
      label,
      handled: { prId: pr.pullRequest.prId, prNumber: number, kinds, all: clearsAllOf(held, kinds) },
    }),
    onGithub: (label) =>
      prUrl
        ? { label: `${label} ↗`, external: prUrl, aria: `${label} #${number} on GitHub (opens in a new tab)` }
        : { label: 'See what to do', href: next, aria: `See what to do on PR #${number}` },
    toNext: (label) => ({ label, href: next, aria: `${label} on PR #${number}` }),
  };
}

export const changesRow: Row = ({ first, noRun, byHand, run, onGithub, toNext, handled }) => {
  const changes = first('CHANGES_REQUESTED');
  if (!changes) return null;
  return {
    kind: 'changes',
    tone: 'amber',
    pill: 'Changes requested',
    move: noRun
      ? `A reviewer asked for changes. Make them on GitHub: no run adds to ${byHand ? 'a pull request you opened yourself' : 'a pull request in a repo that said no'}.`
      : `A reviewer asked for changes. Start run ${run} on them.`,
    action: noRun ? onGithub('Open the pull request') : toNext(`Start run ${run}`),
    secondary: noRun ? handled("I've done it", ['CHANGES_REQUESTED']) : null,
    at: timeOrInfinity(changes.at),
  };
};

export const commentRow: Row = ({ first, noRun, run, onGithub, toNext, handled }) => {
  const comment = first('COMMENT');
  if (!comment) return null;
  return {
    kind: 'comment',
    tone: 'amber',
    pill: 'New comment',
    move: noRun
      ? 'Someone commented on it. Reply on GitHub.'
      : `Someone commented on it. Let run ${run} answer, or reply on GitHub.`,
    action: noRun ? onGithub('Reply on GitHub') : toNext(`Answer with run ${run}`),
    secondary: noRun ? handled("I've replied", ['COMMENT']) : null,
    at: timeOrInfinity(comment.at),
  };
};

export const checkRow: Row = ({ first, noRun, run, onGithub, toNext, handled }) => {
  const check = first('CHECK_FAILED');
  if (!check) return null;
  const names = clipped(check.detail?.trim() || 'A check', 80);
  const fails = names.includes(', ') ? 'fail' : 'fails';
  return {
    kind: 'check',
    tone: 'red',
    pill: 'Check failing',
    move: noRun
      ? `${names} ${fails} on your pull request. Fix it on your branch.`
      : `${names} ${fails} on your pull request. Start run ${run} to fix it.`,
    action: noRun ? onGithub('Open the pull request') : toNext(`Fix with run ${run}`),
    secondary: noRun ? handled("I've fixed it", ['CHECK_FAILED']) : null,
    at: timeOrInfinity(check.at),
  };
};

export const repliesRow: Row = ({ drafts, runs, number }) => {
  // Held back by the run's plan (the not-posted row says them), or waiting for its first reply (no row): not to approve.
  const waiting = drafts.filter(isToApprove);
  if (!waiting.length) return null;
  const by = runs.find(({ attemptId }) => attemptId === waiting[0].attemptId)?.round?.round;
  return {
    kind: 'replies',
    tone: 'amber',
    pill: 'Replies to approve',
    move: `${by ? `Run ${by}` : 'A run'} drafted ${pluralRawOrS(waiting.length, 'reply', 'replies')} to ${draftsTo(waiting)}. Read and post them.`,
    action: {
      label: waiting.length === 1 ? 'Approve the reply' : 'Approve replies',
      href: pullRequestByAttemptPath(waiting[0].attemptId),
      aria: `Approve the replies on PR #${number}`,
    },
    secondary: null,
    at: Math.min(...waiting.map(({ createdAt }) => timeOrInfinity(createdAt))),
  };
};

export const notPostedRow: Row = ({ pr, drafts, runs, number }) => {
  const notPosted = replyRowOf(drafts, runs, orgOf(pr.nameWithOwner));
  if (!notPosted) return null;
  return {
    kind: 'reply-failed',
    tone: notPosted.tone,
    pill: notPosted.pill,
    move: notPosted.move,
    action: {
      label: notPosted.label,
      href: pullRequestByAttemptPath(notPosted.runId, { query: { move: 'reply-failed' } }),
      aria: `${notPosted.label} on PR #${number}`,
    },
    secondary: null,
    at: Math.min(...notPosted.drafts.map(({ updatedAt }) => timeOrInfinity(updatedAt))),
  };
};

export const conversationRow: Row = ({ first, toNext, handled }) => {
  const talk = first('CONVERSATION');
  if (!talk) return null;
  return {
    kind: 'conversation',
    tone: 'amber',
    pill: 'Conversation comment',
    move: "Someone commented in the pull request's conversation. Read it, and reply on GitHub if it asks for one.",
    action: toNext('See the comment'),
    secondary: handled("I've replied", ['CONVERSATION']),
    at: timeOrInfinity(talk.at),
  };
};

export const checkYoursRow: Row = ({ first, onGithub, handled }) => {
  const yours = first('CHECK_YOURS');
  if (!yours) return null;
  const todo = yours.detail?.trim();
  return {
    kind: 'check-yours',
    tone: 'amber',
    pill: 'Check only you can clear',
    move: todo ? endSentence(clipped(todo, 300)) : 'A failing check is yours to clear: no run can. See it on GitHub.',
    action: onGithub('Open the pull request'),
    secondary: handled("I've done it", ['CHECK_YOURS']),
    at: timeOrInfinity(yours.at),
  };
};

/** The agreement: signed by a comment posted word for word, or on its page. */
export const agreementRow: Row = ({ pr, first, number, prUrl, toNext, handled }) => {
  const cla = first('CLA');
  if (!cla) return null;
  const conventions = pr.conventions?.cla;
  const agreement = agreementOf(conventions);
  const signComment = conventions?.signComment?.trim();
  const signUrl = httpsOnly(conventions?.signUrl);
  const claCheck = conventions?.check?.trim() || cla.detail?.trim();
  if (signComment) {
    return {
      kind: 'agreement',
      tone: 'amber',
      pill: 'Agreement to sign',
      move: `Only you can sign the repo's ${agreement}; its bot records it from this comment on PR #${number}, word for word: "${clipped(signComment, 300)}"`,
      action: prUrl
        ? {
            label: 'Copy and open the PR ↗',
            external: prUrl,
            copy: signComment,
            aria: `Copy the comment and open PR #${number} on GitHub (opens in a new tab)`,
          }
        : toNext('See the comment'),
      secondary: handled('I posted it', ['CLA']),
      at: timeOrInfinity(cla.at),
    };
  }
  const page = signUrl ?? prUrl;
  return {
    kind: 'cla',
    tone: 'amber',
    pill: `${agreement} to sign`,
    move: `The repo merges code only from people who signed its ${agreement}${
      claCheck ? ` (its check: ${clipped(claCheck, 80)})` : ''
    }, and only you can sign it. Sign it on its page; this clears once the check passes.`,
    action: page
      ? {
          label: `Sign the ${agreement} ↗`,
          external: page,
          aria: `Sign the ${agreement} for PR #${number} (opens in a new tab)`,
        }
      : toNext(`Sign the ${agreement}`),
    secondary: handled('I signed it', ['CLA']),
    at: timeOrInfinity(cla.at),
  };
};

export const titleRow: Row = ({ pr, first, toNext }) => {
  const title = first('TITLE');
  const issue = pr.prIssues?.find(({ kind }) => kind === 'TITLE');
  if (!title && !issue) return null;
  return {
    kind: 'title',
    tone: 'amber',
    pill: 'Title rule',
    move: `${ruleSource(issue, 'The repo sets a rule for pull request titles')}, and this one breaks it. ${
      issue ? 'Fix it in one click.' : 'Retitle the pull request on GitHub.'
    }`,
    action: toNext('Fix the title'),
    secondary: null,
    at: timeOrInfinity(title?.at ?? pr.pullRequest.openedAt),
  };
};

export const descriptionRow: Row = ({ pr, toNext }) => {
  const template = pr.prIssues?.find(({ kind }) => kind === 'TEMPLATE');
  if (!template) return null;
  // The repo leaves its template to the person who tested the change: no one-click fix, the user fills it on GitHub.
  const yours = !template.check;
  return {
    kind: 'description',
    tone: 'amber',
    pill: 'Description rule',
    move: yours
      ? `${ruleSource(template, "The repo's rules")} say the person who tested the change fills in the description, so the agent left it empty. Open it for what to write and tick, section by section.`
      : `The repo's "${template.check}" check fails on the description. Edit it on the rules card, with the check's own words beside it.`,
    action: toNext(yours ? 'Fill in the description' : 'Fix the description'),
    secondary: null,
    at: timeOrInfinity(pr.pullRequest.openedAt),
  };
};

export const changelogRow: Row = ({ pr, toNext }) => {
  const issue = pr.prIssues?.find(({ kind }) => kind === 'CHANGELOG');
  if (!issue) return null;
  return {
    kind: 'changelog',
    tone: 'amber',
    pill: 'Changelog rule',
    move: `${ruleSource(issue, 'The repo wants a changelog line for each pull request')}, and this one is missing or off. Fix it in one click.`,
    action: toNext('Fix the changelog'),
    secondary: null,
    at: timeOrInfinity(pr.pullRequest.openedAt),
  };
};

/** Where the pull request's proof stands; none on one opened by hand. */
const stageOf = ({ pr, byHand, now }: PrRead) => (byHand ? null : proofStageOf(pr.proof, true, now));

/**
 * The proof's row: whenever the proof waits on the user or their agent (it outlives an "I've done it" on the block),
 * and a posted one while the block it answers stands. A block newer than that is the bot's own row.
 */
export const proofRow: Row = (read) => {
  const { pr, first, toNext } = read;
  const blocked = first('BOT_BLOCKED');
  const stage = stageOf(read);
  if (!stage) return null;
  if (!proofWaits(stage) && !(blocked && proofTellsBlock(stage, pr.proof?.session, blocked.at))) return null;
  const row = proofCandidateOf(pr, stage, blocked ? botVerdictOf(blocked).by : null, toNext);
  return row && { ...row, at: timeOrInfinity(blocked?.at ?? pr.proof?.session?.stateAt) };
};

export const botRow: Row = (read) => {
  const { pr, first, toNext } = read;
  const blocked = first('BOT_BLOCKED');
  if (!blocked || proofTellsBlock(stageOf(read), pr.proof?.session, blocked.at)) return null;
  const { by, verdict } = botVerdictOf(blocked);
  return {
    kind: 'bot',
    tone: 'amber',
    pill: 'Bot blocks merge',
    move: `${by ?? 'A review bot'} holds the merge until you do what it asks: "${clipped(verdict || 'Blocked before merge', 120)}" Read what it asks.`,
    action: toNext('See what it asks'),
    secondary: null,
    at: timeOrInfinity(blocked.at),
  };
};

/** A run that ended: its commits not pushed, stopped before it was done, or a no-go with what is left to the user. */
export const runEndedRow: Row = ({ pr, first, run, toNext }) => {
  const ended = first('RUN_ENDED');
  if (!ended) return null;
  const round = ended.round ?? (pr.followUps?.used || null);
  const name = round ? `Run ${round}` : 'The last run';
  const outcome = runOutcomeOf(ended);
  const said = outcome === 'push_failed' ? pushDetailOf(ended.detail) : ended.detail?.trim();
  const detail = said ? clipped(said, 200) : null;
  const at = timeOrInfinity(ended.at);
  if (outcome === 'push_failed') {
    return {
      kind: 'push-failed',
      tone: 'red',
      pill: round ? `Run ${round} not pushed` : 'Push failed',
      move: `${name}'s commits could not be pushed${detail ? `: ${endSentence(detail)}` : '.'} Start run ${run} to make the change again on the pull request as it is now.`,
      action: toNext(`Try run ${run}`),
      secondary: null,
      at,
    };
  }
  if (outcome === 'stopped') {
    return {
      kind: 'run-stopped',
      tone: 'red',
      pill: round ? `Run ${round} stopped` : 'Run stopped',
      move: `${name} stopped${detail ? `: ${endSentence(detail)}` : '.'} Start run ${run}, or handle it yourself.`,
      action: toNext(`Try run ${run}`),
      secondary: null,
      at,
    };
  }
  return {
    kind: 'run-found',
    tone: 'amber',
    pill: 'Only you can do this',
    move: `${name} changed nothing: ${detail ? endSentence(detail) : 'what is left is yours to do.'}`,
    action: toNext('See what to do'),
    secondary: null,
    at,
  };
};

/** A kind this UI does not know yet still says something: a run reads everything on the pull request. */
export const otherRow: Row = ({ signals, noRun, run, onGithub, toNext }) => {
  const unknown = signals.find(({ kind }) => !KNOWN_KINDS.has(kind));
  if (!unknown) return null;
  return {
    kind: 'other',
    tone: 'amber',
    pill: 'Something changed',
    move: noRun
      ? 'Something changed on it. See what on GitHub.'
      : `Something changed on it. Start run ${run} to look at it, or see what on GitHub.`,
    action: noRun ? onGithub('Open the pull request') : toNext(`Start run ${run}`),
    secondary: null,
    at: timeOrInfinity(unknown.at),
  };
};

export const dcoRow: Row = ({ first, byHand, toNext }) => {
  const dco = first('DCO');
  if (!dco) return null;
  return {
    kind: 'dco',
    tone: 'red',
    pill: 'Sign-off missing',
    move: byHand
      ? 'The repo needs your Signed-off-by on every commit, and only you can certify it. See how to add it; the code stays the same.'
      : 'The repo needs your Signed-off-by on every commit, and only you can certify it. One click adds it; the code stays the same.',
    action: toNext(byHand ? 'See how to sign off' : 'Sign off and push'),
    secondary: null,
    at: timeOrInfinity(dco.at),
  };
};

export const repoOutRow: Row = ({ first, toNext, handled }) => {
  const out = first('REPO_OUT');
  if (!out) return null;
  const reason = repoOutReasonOf(out.detail);
  return {
    kind: 'repo-out',
    tone: 'amber',
    pill: 'Repo out of Contribute',
    move: `${repoOutTextOf(reason)} ${
      reason === 'pr_misses'
        ? 'Close it on GitHub if you no longer want it, or click Keep it open.'
        : 'Close it on GitHub, or click Keep it open.'
    }`,
    action: toNext('See your options'),
    secondary: handled('Keep it open', ['REPO_OUT']),
    at: timeOrInfinity(out.at),
  };
};

export const silentRow: Row = ({ first, toNext, handled }) => {
  const silent = first('SILENT');
  if (!silent) return null;
  return {
    kind: 'silent',
    tone: 'amber',
    pill: 'No answer in 30 days',
    move: `${silentTextOf(silent.detail)} Click Keep it open to keep it, or close it yourself on GitHub.`,
    action: toNext('See your options'),
    secondary: handled('Keep it open', ['SILENT']),
    at: timeOrInfinity(silent.at),
  };
};

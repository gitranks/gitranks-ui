import { githubUrlOf } from './attempt-format';
import type { ContributePrSignalKind } from './contribute.types';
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
import { pullRequestByAttemptPath } from './paths';
import { httpsOnly, PR_FIX_WORDS } from './pr-conventions';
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
import type { Candidate, NeedsYouAction, NeedsYouKind, NeedsYouSecondary, PrContext } from './pr-moves.types';
import { proofCandidateOf } from './pr-moves-proof';
import { proofStageOf, proofTellsBlock, proofWaits } from './proof';
import { timeOrInfinity } from '@/lib/text/time';
import { endSentence, pluralRawOrS } from '@/lib/text/words';

/**
 * What waits on an open pull request, as its page builds its moves from it (2026-11-03): each reason with its pill,
 * the user's move in one sentence and one button, in Needs you's order (`candidatesOf`). The Pull requests tab's list
 * is the API's (`contributeNeedsYou`, worded by `needs-you-words.ts`); the page keeps this model of its own, and a
 * parity spec holds the two to the same lead. Pure.
 */

const KNOWN_KINDS = new Set<string>(PR_SIGNAL_KINDS);

/**
 * The reasons on an open pull request, in Needs you's order: what a run can do first (changes requested, a review
 * comment, a failing check), the replies, then the user's own, led by a comment in the conversation and the checks
 * only they can clear.
 */
export function candidatesOf({ pr, drafts, runs, now }: PrContext): Candidate[] {
  const signals = pr.needsYou?.signals ?? [];
  const first = (kind: ContributePrSignalKind) => signals.find((signal) => signal.kind === kind);
  const number = pr.pullRequest.number;
  const prUrl = githubUrlOf(pr.pullRequest.url);
  const next = pullRequestByAttemptPath(pr.attemptId, { query: { session: 'next' } });
  const run = nextRunOf(pr);
  // A pull request the user opened by hand takes no run: what a run would do is theirs, on GitHub.
  const byHand = pr.openedBy === 'HAND';
  // Nor does one in a repo that said no to AI-made PRs: what a run would do is the user's, on GitHub.
  const saidNo = repoSaidNoOf(signals);
  const noRun = byHand || saidNo;
  const held = signals.map(({ kind }) => kind);
  const handled = (label: string, kinds: ContributePrSignalKind[]): NeedsYouSecondary => ({
    label,
    handled: { prId: pr.pullRequest.prId, prNumber: number, kinds, all: clearsAllOf(held, kinds) },
  });
  const onGithub = (label: string): NeedsYouAction =>
    prUrl
      ? { label: `${label} ↗`, external: prUrl, aria: `${label} #${number} on GitHub (opens in a new tab)` }
      : { label: 'See what to do', href: next, aria: `See what to do on PR #${number}` };
  const toNext = (label: string): NeedsYouAction => ({ label, href: next, aria: `${label} on PR #${number}` });
  const list: Candidate[] = [];

  const changes = first('CHANGES_REQUESTED');
  if (changes) {
    list.push({
      kind: 'changes',
      tone: 'amber',
      pill: 'Changes requested',
      move: noRun
        ? `A reviewer asked for changes. Make them on GitHub: no run adds to ${byHand ? 'a pull request you opened yourself' : 'a pull request in a repo that said no'}.`
        : `A reviewer asked for changes. Start run ${run} on them.`,
      action: noRun ? onGithub('Open the pull request') : toNext(`Start run ${run}`),
      secondary: noRun ? handled("I've done it", ['CHANGES_REQUESTED']) : null,
      at: timeOrInfinity(changes.at),
    });
  }
  const comment = first('COMMENT');
  if (comment) {
    list.push({
      kind: 'comment',
      tone: 'amber',
      pill: 'New comment',
      move: noRun
        ? 'Someone commented on it. Reply on GitHub.'
        : `Someone commented on it. Let run ${run} answer, or reply on GitHub.`,
      action: noRun ? onGithub('Reply on GitHub') : toNext(`Answer with run ${run}`),
      secondary: noRun ? handled("I've replied", ['COMMENT']) : null,
      at: timeOrInfinity(comment.at),
    });
  }
  const check = first('CHECK_FAILED');
  if (check) {
    const names = clipped(check.detail?.trim() || 'A check', 80);
    const fails = names.includes(', ') ? 'fail' : 'fails';
    list.push({
      kind: 'check',
      tone: 'red',
      pill: 'Check failing',
      move: noRun
        ? `${names} ${fails} on your pull request. Fix it on your branch.`
        : `${names} ${fails} on your pull request. Start run ${run} to fix it.`,
      action: noRun ? onGithub('Open the pull request') : toNext(`Fix with run ${run}`),
      secondary: noRun ? handled("I've fixed it", ['CHECK_FAILED']) : null,
      at: timeOrInfinity(check.at),
    });
  }

  // Held back by the run's plan (the not-posted row says them), or waiting for its first reply (no row): not to approve.
  const waiting = drafts.filter(isToApprove);
  if (waiting.length) {
    const by = runs.find(({ attemptId }) => attemptId === waiting[0].attemptId)?.round?.round;
    list.push({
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
    });
  }
  const notPosted = replyRowOf(drafts, runs, orgOf(pr.nameWithOwner));
  if (notPosted) {
    list.push({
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
    });
  }

  // The user's own, with no run for either: a comment in the conversation is theirs to read and answer, and a run
  // judged these checks theirs to clear. Each its own row, so marking one handled leaves the other.
  const talk = first('CONVERSATION');
  if (talk) {
    list.push({
      kind: 'conversation',
      tone: 'amber',
      pill: 'Conversation comment',
      move: "Someone commented in the pull request's conversation. Read it, and reply on GitHub if it asks for one.",
      action: toNext('See the comment'),
      secondary: handled("I've replied", ['CONVERSATION']),
      at: timeOrInfinity(talk.at),
    });
  }
  const yours = first('CHECK_YOURS');
  if (yours) {
    const todo = yours.detail?.trim();
    list.push({
      kind: 'check-yours',
      tone: 'amber',
      pill: 'Check only you can clear',
      move: todo ? endSentence(clipped(todo, 300)) : 'A failing check is yours to clear: no run can. See it on GitHub.',
      action: onGithub('Open the pull request'),
      secondary: handled("I've done it", ['CHECK_YOURS']),
      at: timeOrInfinity(yours.at),
    });
  }

  const cla = first('CLA');
  if (cla) {
    const conventions = pr.conventions?.cla;
    const agreement = agreementOf(conventions);
    const signComment = conventions?.signComment?.trim();
    const signUrl = httpsOnly(conventions?.signUrl);
    const claCheck = conventions?.check?.trim() || cla.detail?.trim();
    list.push(
      signComment
        ? {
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
          }
        : {
            kind: 'cla',
            tone: 'amber',
            pill: `${agreement} to sign`,
            move: `The repo merges code only from people who signed its ${agreement}${
              claCheck ? ` (its check: ${clipped(claCheck, 80)})` : ''
            }, and only you can sign it. Sign it on its page; this clears once the check passes.`,
            action:
              signUrl || prUrl
                ? {
                    label: `Sign the ${agreement} ↗`,
                    external: (signUrl ?? prUrl) as string,
                    aria: `Sign the ${agreement} for PR #${number} (opens in a new tab)`,
                  }
                : toNext(`Sign the ${agreement}`),
            secondary: handled('I signed it', ['CLA']),
            at: timeOrInfinity(cla.at),
          },
    );
  }

  const issues = pr.prIssues ?? [];
  const title = first('TITLE');
  const titleIssue = issues.find(({ kind }) => kind === 'TITLE');
  if (title || titleIssue) {
    list.push({
      kind: 'title',
      tone: 'amber',
      pill: 'Title rule',
      move: `${ruleSource(titleIssue, 'The repo sets a rule for pull request titles')}, and this one breaks it. ${
        titleIssue ? 'Fix it in one click.' : 'Retitle the pull request on GitHub.'
      }`,
      action: toNext('Fix the title'),
      secondary: null,
      at: timeOrInfinity(title?.at ?? pr.pullRequest.openedAt),
    });
  }
  const template = issues.find(({ kind }) => kind === 'TEMPLATE');
  if (template) {
    // The repo leaves its template to the person who tested the change: no one-click fix, the user fills it on GitHub.
    const yours = !template.check;
    list.push({
      kind: 'description',
      tone: 'amber',
      pill: 'Description rule',
      move: yours
        ? `${ruleSource(template, "The repo's rules")} say the person who tested the change fills in the description, so the agent left it empty. Open it for what to write and tick, section by section.`
        : `The repo's ${template.check ? `"${template.check}"` : 'template'} check fails on the description. Edit it on the rules card, with the check's own words beside it.`,
      action: toNext(yours ? 'Fill in the description' : 'Fix the description'),
      secondary: null,
      at: timeOrInfinity(pr.pullRequest.openedAt),
    });
  }
  if (issues.some(({ kind }) => kind === 'CHANGELOG')) {
    list.push({
      kind: 'changelog',
      tone: 'amber',
      pill: 'Changelog rule',
      move: `${ruleSource(
        issues.find(({ kind }) => kind === 'CHANGELOG'),
        'The repo wants a changelog line for each pull request',
      )}, and this one is missing or off. Fix it in one click.`,
      action: toNext('Fix the changelog'),
      secondary: null,
      at: timeOrInfinity(pr.pullRequest.openedAt),
    });
  }

  // The proof's row: whenever the proof waits on the user or their agent (it outlives an "I've done it" on the block),
  // and a posted one while the block it answers stands. A block newer than that is the bot's own row.
  const blocked = first('BOT_BLOCKED');
  const stage = byHand ? null : proofStageOf(pr.proof, true, now);
  const proofRow =
    stage && (proofWaits(stage) || (blocked && proofTellsBlock(stage, pr.proof?.session, blocked.at)))
      ? proofCandidateOf(pr, stage, blocked ? botVerdictOf(blocked).by : null, toNext)
      : null;
  if (proofRow) list.push({ ...proofRow, at: timeOrInfinity(blocked?.at ?? pr.proof?.session?.stateAt) });
  if (blocked && !proofTellsBlock(stage, pr.proof?.session, blocked.at)) {
    const { by, verdict } = botVerdictOf(blocked);
    list.push({
      kind: 'bot',
      tone: 'amber',
      pill: 'Bot blocks merge',
      move: `${by ?? 'A review bot'} holds the merge until you do what it asks: "${clipped(verdict || 'Blocked before merge', 120)}" Read what it asks.`,
      action: toNext('See what it asks'),
      secondary: null,
      at: timeOrInfinity(blocked.at),
    });
  }

  const ended = first('RUN_ENDED');
  if (ended) {
    const round = ended.round ?? (pr.followUps?.used || null);
    const name = round ? `Run ${round}` : 'The last run';
    const outcome = runOutcomeOf(ended);
    const said = outcome === 'push_failed' ? pushDetailOf(ended.detail) : ended.detail?.trim();
    const detail = said ? clipped(said, 200) : null;
    list.push(
      outcome === 'push_failed'
        ? {
            kind: 'push-failed',
            tone: 'red',
            pill: round ? `Run ${round} not pushed` : 'Push failed',
            move: `${name}'s commits could not be pushed${detail ? `: ${endSentence(detail)}` : '.'} Start run ${run} to make the change again on the pull request as it is now.`,
            action: toNext(`Try run ${run}`),
            secondary: null,
            at: timeOrInfinity(ended.at),
          }
        : outcome === 'stopped'
          ? {
              kind: 'run-stopped',
              tone: 'red',
              pill: round ? `Run ${round} stopped` : 'Run stopped',
              move: `${name} stopped${detail ? `: ${endSentence(detail)}` : '.'} Start run ${run}, or handle it yourself.`,
              action: toNext(`Try run ${run}`),
              secondary: null,
              at: timeOrInfinity(ended.at),
            }
          : {
              kind: 'run-found',
              tone: 'amber',
              pill: 'Only you can do this',
              move: `${name} changed nothing: ${detail ? endSentence(detail) : 'what is left is yours to do.'}`,
              action: toNext('See what to do'),
              secondary: null,
              at: timeOrInfinity(ended.at),
            },
    );
  }

  // A kind this UI does not know yet still says something: a run reads everything on the pull request.
  const unknown = signals.find(({ kind }) => !KNOWN_KINDS.has(kind));
  if (unknown) {
    list.push({
      kind: 'other',
      tone: 'amber',
      pill: 'Something changed',
      move: noRun
        ? 'Something changed on it. See what on GitHub.'
        : `Something changed on it. Start run ${run} to look at it, or see what on GitHub.`,
      action: noRun ? onGithub('Open the pull request') : toNext(`Start run ${run}`),
      secondary: null,
      at: timeOrInfinity(unknown.at),
    });
  }

  const dco = first('DCO');
  if (dco) {
    list.push({
      kind: 'dco',
      tone: 'red',
      pill: 'Sign-off missing',
      move: byHand
        ? 'The repo needs your Signed-off-by on every commit, and only you can certify it. See how to add it; the code stays the same.'
        : 'The repo needs your Signed-off-by on every commit, and only you can certify it. One click adds it; the code stays the same.',
      action: toNext(byHand ? 'See how to sign off' : 'Sign off and push'),
      secondary: null,
      at: timeOrInfinity(dco.at),
    });
  }

  // GitRanks' own: the repo left Contribute, or no one has answered the pull request for 30 days. Closing it or keeping
  // it open is the user's call; no run is offered.
  const out = first('REPO_OUT');
  if (out) {
    const reason = repoOutReasonOf(out.detail);
    list.push({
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
    });
  }
  const silent = first('SILENT');
  if (silent) {
    list.push({
      kind: 'silent',
      tone: 'amber',
      pill: 'No answer in 30 days',
      move: `${silentTextOf(silent.detail)} Click Keep it open to keep it, or close it yourself on GitHub.`,
      action: toNext('See your options'),
      secondary: handled('Keep it open', ['SILENT']),
      at: timeOrInfinity(silent.at),
    });
  }

  // A fix that failed takes the place of what it fixed, while that still waits: what went wrong, and what to do.
  const fix = pr.prFix;
  const fixed = fix ? FIXED_BY[fix.kind] : undefined;
  const at = fixed ? list.findIndex(({ kind }) => kind === fixed) : -1;
  if (fix?.state === 'FAILED' && at >= 0) {
    const note = fix.note?.trim() ? `: ${endSentence(clipped(fix.note, 160))}` : '.';
    list[at] = {
      kind: 'fix-failed',
      tone: 'red',
      pill: 'A fix failed',
      move: `${PR_FIX_WORDS[fix.kind]} did not go through${note} ${
        fix.kind === 'SIGN_OFF'
          ? 'Try again, or sign off by hand: git rebase --signoff HEAD~N (N: the commits on the pull request), then git push --force-with-lease.'
          : 'Try again, or make the change on GitHub.'
      }`,
      action: toNext('See what happened'),
      secondary: null,
      at: timeOrInfinity(fix.at),
    };
  }
  return list;
}

/** The row each fix stands for: the sign-off's DCO, the retitle's title, the description's template, the changelog. */
export const FIXED_BY: Record<string, NeedsYouKind> = {
  SIGN_OFF: 'dco',
  TITLE: 'title',
  BODY: 'description',
  CHANGELOG: 'changelog',
  LINK: 'changelog',
};

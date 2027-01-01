'use client';

import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { type ReactNode, useEffect, useRef, useState, useTransition } from 'react';

import { NoteForm } from './note-form';
import { TimelineLine } from './public-page-line';
import { PullRequestFootLinks } from '@/components/workspace/pr-parts/foot-links';
import { PullRequestIssueCard } from '@/components/workspace/pr-parts/issue-card';
import { PullRequestBox, PullRequestOutcomeLine } from '@/components/workspace/pr-parts/pr-box';
import { FixLinkLine, PullRequestCards } from '@/components/workspace/pr-parts/pr-cards';
import { SinceOpened } from '@/components/workspace/pr-parts/round-asks';
import { RoundsList } from '@/components/workspace/pr-parts/rounds-list';
import { StageStrip } from '@/components/workspace/pr-parts/stage-strip';
import { useGrantGithub } from '@/components/workspace/setup/use-grant-github';
import { attemptActionErrorMessage, type ContributeActionResult, retryErrorMessage } from '@/lib/workspace/errors';
import { SEND_BACK_NOTE_MAX } from '@/lib/workspace/mcp/token';
import { pullRequestByAttemptPath } from '@/lib/workspace/paths';
import {
  discardAttempt,
  fixPullRequest,
  retryAttempt,
  sendBackToAgent,
  setPrTimeline,
  vetoAutopilot,
} from '@/lib/workspace/pull-request/attempts.actions';
import type { WalkthroughSendBack } from '@/lib/workspace/pull-request/blocked-walkthrough';
import type { PressWarnings } from '@/lib/workspace/pull-request/press-warnings';
import {
  markCommentAsksAction,
  markRoundNotNeededAction,
  reopenRoundAction,
  sendRoundAction,
  setReplyAction,
} from '@/lib/workspace/pull-request/pull-request.actions';
import type { BoxEnding } from '@/lib/workspace/pull-request/pull-request-ending';
import type { OnlyYouWords } from '@/lib/workspace/pull-request/pull-request-only-you';
import { PROOF_ANCHOR, type PullRequestLinks } from '@/lib/workspace/pull-request/pull-request-page';
import type { PullRequestPage } from '@/lib/workspace/pull-request/pull-request-page.types';
import { approveRepliesAsOneComment, approveReply, startFollowUp } from '@/lib/workspace/pull-request/replies.actions';
import { PR_TITLE_MAX } from '@/lib/workspace/session/attempt-format';
import { FOLLOW_UP_NOTE_MAX } from '@/lib/workspace/session/follow-up-format';
import { requestKeyOf } from '@/lib/workspace/session/one-comment';
import { useFastChanges } from '@/lib/workspace/shell/use-changes';
import type { PullRequestBox as Box, PullRequestRef } from '@/types/generated/graphql';

/** The boxes in which the agent or GitRanks works: the page moves on by itself then. */
const WORKING: readonly Box[] = ['FIXING', 'WRITING_WALKTHROUGH', 'REWRITING_WALKTHROUGH', 'OPENING', 'ROUND_WORKING'];

/** Whether the page asks for its read again by itself. */
const isWorking = (page: Pick<PullRequestPage, 'working' | 'box'>) => page.working || WORKING.includes(page.box);

/**
 * Today's calls the page keeps, by what they act on: each is left out (its button with it) when the page has nothing
 * for it to act on.
 */
export type PullRequestOps = {
  /** The fix's first attempt. */
  attemptId: string;
  /** The open pull request, for a hosted round's start. */
  prId: string | null;
  /** The run a round's "Send it back to your agent" goes to. */
  runId: string | null;
  /** Whether a walkthrough that waits for another pass can go back to the person's own agent (a send-back left). */
  walkthroughSendBack: WalkthroughSendBack;
  /** The attempt "Try again" starts again; null when nothing can. */
  retryId: string | null;
  /** "Discard this fix", while there is no pull request. */
  discard: boolean;
  /** Replies that did not post, by the run that drafted them. */
  failedReplies: { runId: string; draftIds: string[] } | null;
  /** The public page's switch, for a pull request whose approval carried that choice: hide it, or show it again. */
  timeline: { nameWithOwner: string; number: number; shown: boolean } | null;
  /** Where the page comes back to after GitHub's access screen. */
  returnTo: Route;
};

type Form = { kind: 'sendBack'; round: number | null } | { kind: 'rename' } | { kind: 'retry' } | null;

/**
 * Gives the focus back once a form's dialog closes: to the row that opened it, while it is there; to "N more waiting" if
 * that row has left; otherwise to the box's first action, or its title when it has none.
 */
function focusBox(opener: HTMLElement | null = null) {
  requestAnimationFrame(() => {
    if (opener?.isConnected && !(opener as HTMLButtonElement).disabled) return opener.focus();
    const line = opener ? document.querySelector<HTMLElement>('[data-box] [data-more-waiting] > button') : null;
    if (line) return line.focus();
    const action = document.querySelector<HTMLElement>('[data-box] [data-box-actions] :is(a, button):not([disabled])');
    if (action) return action.focus();
    const title = document.querySelector<HTMLElement>('[data-box] h2');
    if (!title) return;
    title.tabIndex = -1;
    title.focus();
  });
}

/**
 * The pull request's page, one for Learn and Contribute: the issue's card, the strip, the box with its one action and
 * what else waits, the two cards, the rounds and the rules' line. Each press goes to the API and the page draws what it
 * answers; while a stage works, the page reads itself again every few seconds.
 */
export function PullRequestPageView({
  page: read,
  now,
  refInput,
  links,
  fixUrl,
  ops,
  openRound = null,
  proof,
  proofWords = null,
  maintainers,
  takeDown,
  walkthroughBlocked = null,
  ending = null,
  reason = null,
  warnings,
  approve = null,
}: {
  page: PullRequestPage;
  now: Date;
  refInput: PullRequestRef;
  links: PullRequestLinks;
  /** The fix's public page, once open (Learn). */
  fixUrl: string | null;
  ops: PullRequestOps;
  /** A run's address: the page opens at its round. */
  openRound?: number | null;
  /** Today's proof card, when a bot asks for proof. */
  proof?: ReactNode;
  /** What the box says of that proof once it is under way or posted; null while the card has the person's next step. */
  proofWords?: Partial<OnlyYouWords> | null;
  /** The maintainers' "this PR helped" notes, each to hide or show again. */
  maintainers?: ReactNode;
  /** "Take the walkthrough down", for a Learn fix's public walkthrough. */
  takeDown?: ReactNode;
  /** A walkthrough of an older version waits for another pass by the person's agent, read apart. */
  walkthroughBlocked?: { reason: string | null } | null;
  /** How the first attempt ended, or why its last send came back to the review, read apart (`endingOf`). */
  ending?: BoxEnding | null;
  /** Why the change waits for the person's approval, read apart (`reviewReasonLineOf`). */
  reason?: string | null;
  /** What to know before a press, read apart. */
  warnings?: PressWarnings;
  /**
   * Approve, while the newest fix waits for it: drawn in the box's place, and what it shows (the agent's report, the
   * pull request's text, the change) in the cards' place, which fold back once it is sent.
   */
  approve?: ReactNode;
}) {
  const router = useRouter();
  // The page a call answered, kept until the next read of the page arrives.
  const [answered, setAnswered] = useState<{ from: PullRequestPage; page: PullRequestPage } | null>(null);
  const page = answered && answered.from === read ? answered.page : read;
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [form, setFormState] = useState<Form>(null);
  // The row of "N more waiting" whose button opened the form, to give the focus back to.
  const opener = useRef<HTMLElement | null>(null);
  const setForm = (next: Form) => {
    if (next && !form) {
      const active = document.activeElement;
      opener.current = active instanceof HTMLElement && active.closest('[data-more-waiting-item]') ? active : null;
    }
    setFormState(next);
    // A form opens without an earlier call's error; it says its own.
    if (next) setError(null);
    else focusBox(opener.current);
  };
  // The public page's switch as the person last set it here, until the next read of the page.
  const [shown, setShown] = useState<{ from: PullRequestPage; shown: boolean } | null>(null);
  const timelineShown = shown && shown.from === read ? shown.shown : (ops.timeline?.shown ?? false);
  const [discardError, setDiscardError] = useState<string | null>(null);
  const grant = useGrantGithub(ops.returnTo);
  const working = isWorking(page);

  // A run's address opens the page at its round: drawn open, and in view.
  useEffect(() => {
    if (openRound !== null) document.querySelector(`[data-round="${openRound}"]`)?.scrollIntoView({ block: 'start' });
  }, [openRound]);

  // While a stage is working, the workspace's one poll goes fast; it reads this page again when the attempt moves.
  useFastChanges(working);

  /** A call: its error under the box, or what it answered. */
  const act = <T,>(
    call: () => Promise<ContributeActionResult<T>>,
    then: (data: T) => void = () => router.refresh(),
    message: (
      error: Parameters<typeof attemptActionErrorMessage>[0],
      text?: string,
    ) => string = attemptActionErrorMessage,
  ) =>
    startTransition(async () => {
      setError(null);
      const result = await call();
      if (!result.ok) {
        setError(message(result.error, result.message));
        return;
      }
      then(result.data);
    });

  /** A call that answers the page after it: drawn at once; null (not the person's any more) reads the page again. */
  const onPage = (call: () => Promise<ContributeActionResult<PullRequestPage | null>>) =>
    act(call, (next) => {
      if (next) setAnswered({ from: read, page: next });
      else router.refresh();
    });

  const onOnlyYou = (kind: string, which: 'main' | 'alt') => {
    switch (kind) {
      case 'dco':
        if (which === 'alt') return openOnGitHub(page.url);
        return act(() => fixPullRequest({ attemptId: ops.attemptId, kind: 'SIGN_OFF' }));
      case 'co_author':
        return act(() => fixPullRequest({ attemptId: ops.attemptId, kind: 'CO_AUTHOR' }));
      case 'title':
        return setForm({ kind: 'rename' });
      case 'github':
        return grant.grant();
      case 'bot_blocked':
        return document.getElementById(PROOF_ANCHOR)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      case 'replies_failed': {
        const failed = ops.failedReplies;
        if (!failed) return router.refresh();
        if (which === 'alt') {
          return act(async () => {
            for (const id of failed.draftIds) {
              const result = await approveReply(id);
              if (!result.ok) return result;
            }
            return { ok: true as const, data: null };
          });
        }
        return act(() => approveRepliesAsOneComment(failed.runId, { draftIds: failed.draftIds }, requestKeyOf()));
      }
      default:
        return openOnGitHub(page.url);
    }
  };

  const presses = {
    onStartRound: ops.prId ? () => act(() => startFollowUp(ops.prId as string)) : undefined,
    onSendRound: (round: number) => onPage(() => sendRoundAction(refInput, round)),
    onRetry: ops.retryId ? () => setForm({ kind: 'retry' }) : undefined,
    onVeto: page.autoSend ? () => act(() => vetoAutopilot(ops.attemptId)) : undefined,
    onOnlyYou,
  };
  // A walkthrough that waits for another pass goes back to the agent from the fix itself, when a send-back is left; a
  // round, from its run.
  const blocked =
    page.box === 'WALKTHROUGH' && walkthroughBlocked
      ? { ...walkthroughBlocked, sendBack: ops.walkthroughSendBack }
      : null;
  const backTo = blocked ? (ops.walkthroughSendBack === 'yes' ? ops.attemptId : null) : ops.runId;
  const discard = () =>
    startTransition(async () => {
      setDiscardError(null);
      const result = await discardAttempt(ops.attemptId);
      if (!result.ok) {
        setDiscardError(attemptActionErrorMessage(result.error, result.message));
        return;
      }
      router.refresh();
    });
  const sendBack = backTo ? (round: number | null) => setForm({ kind: 'sendBack', round }) : undefined;
  /** Leaves a form: its call's error goes with it. */
  const cancelForm = () => {
    setError(null);
    setForm(null);
  };
  // The form drawn now: one whose action the page no longer offers is not, and is left (below).
  const formShown =
    form?.kind === 'rename' || (form?.kind === 'retry' && !!ops.retryId) || (form?.kind === 'sendBack' && !!backTo);
  // biome-ignore lint/correctness/useExhaustiveDependencies: setForm only sets state and moves the focus; the form and whether it is shown decide.
  useEffect(() => {
    if (form && !formShown) setForm(null);
  }, [form, formShown]);

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5" data-pr-page={page.attemptId}>
      <PullRequestIssueCard page={page} lessonHref={links.lesson} backHref={links.back} />
      <StageStrip page={page} />
      {approve ?? (
        <PullRequestBox
          page={page}
          now={now}
          links={links}
          agent={page.agent}
          stoppedAtLimit={page.stoppedAtLimit}
          walkthroughBlocked={blocked}
          ending={ending}
          proofWords={proofWords}
          reason={reason}
          warnings={warnings}
          pending={pending || grant.pending}
          enterKey={!formShown}
          {...presses}
          onSendBack={sendBack ? () => sendBack(null) : undefined}
        />
      )}
      {form?.kind === 'sendBack' && backTo ? (
        <NoteForm
          title="Send it back to your agent"
          lead={
            blocked
              ? 'Say what to change. Your agent reads it and writes the walkthrough’s questions again.'
              : 'Say what to change. Your agent reads it, changes the round and drafts it again. Nothing is sent before you approve the round.'
          }
          label="What your agent should change"
          submit="Send it back"
          max={SEND_BACK_NOTE_MAX}
          pending={pending}
          error={error}
          onCancel={cancelForm}
          onSubmit={(note) =>
            act(
              () => sendBackToAgent(backTo, note),
              () => {
                setForm(null);
                router.refresh();
              },
            )
          }
        />
      ) : null}
      {form?.kind === 'retry' && ops.retryId ? (
        <NoteForm
          title="Try again"
          lead="Your note comes first: the agent follows it within the rules and limits. You can leave it empty."
          label="A note for the agent"
          submit="Try again"
          max={FOLLOW_UP_NOTE_MAX}
          optional
          pending={pending}
          error={error}
          onCancel={cancelForm}
          onSubmit={(note) => {
            const retryId = ops.retryId;
            if (!retryId) return;
            act(
              () => retryAttempt(retryId, note || undefined),
              (attempt) => {
                // The new attempt's address may draw this same page: the form closes first.
                setForm(null);
                router.push(pullRequestByAttemptPath(attempt.attemptId));
              },
              retryErrorMessage,
            );
          }}
        />
      ) : null}
      {form?.kind === 'rename' ? (
        <NoteForm
          title="Rename the pull request"
          lead="Give it a title that follows the project’s rule. It changes on GitHub at once."
          label="The pull request’s title"
          submit="Rename it"
          max={PR_TITLE_MAX}
          line
          pending={pending}
          error={error}
          onCancel={cancelForm}
          onSubmit={(title) =>
            act(
              () => fixPullRequest({ attemptId: ops.attemptId, kind: 'TITLE', title }),
              () => {
                setForm(null);
                router.refresh();
              },
            )
          }
        />
      ) : null}
      {error && !formShown ? (
        <p role="alert" className="m-0 text-sm text-destructive" data-pr-error="">
          {error}
        </p>
      ) : null}
      <PullRequestOutcomeLine outcome={page.outcome} />
      {proof}
      {approve ? null : <PullRequestCards page={page} now={now} links={links} />}
      {ops.timeline ? (
        <TimelineLine
          pr={ops.timeline}
          shown={timelineShown}
          pending={pending}
          onSwitch={() => {
            const timeline = ops.timeline;
            if (!timeline) return;
            const { nameWithOwner, number } = timeline;
            act(
              () => setPrTimeline({ attemptId: ops.attemptId, shown: !timelineShown, nameWithOwner, number }),
              (result) => {
                setShown({ from: read, shown: result.shown });
                router.refresh();
              },
            );
          }}
        />
      ) : null}
      {fixUrl ? <FixLinkLine url={fixUrl} /> : null}
      {maintainers}
      <RoundsList
        page={page}
        now={now}
        links={links}
        initialOpen={openRound !== null ? [openRound] : undefined}
        onStartRound={presses.onStartRound}
        onSendRound={presses.onSendRound}
        onSendBack={sendBack}
        onMarkNotNeeded={(round, reason) => onPage(() => markRoundNotNeededAction(refInput, round, reason))}
        onReopen={(round) => onPage(() => reopenRoundAction(refInput, round))}
        onAsks={(comment) => onPage(() => markCommentAsksAction(refInput, comment))}
        onReplyLeftOut={(round, reply, leftOut) => onPage(() => setReplyAction(refInput, round, reply, { leftOut }))}
        onReplyText={(round, reply, text) => {
          const leftOut = page.rounds
            .find((each) => each.n === round)
            ?.replies.find((each) => each.id === reply)?.leftOut;
          onPage(() => setReplyAction(refInput, round, reply, { leftOut: leftOut === true, text }));
        }}
      />
      <SinceOpened since={page.since} onAsks={(comment) => onPage(() => markCommentAsksAction(refInput, comment))} />
      {takeDown}
      <PullRequestFootLinks
        rules={page.rules}
        onDiscard={ops.discard && page.number === null && page.box !== 'OPENING' ? discard : undefined}
        discarding={pending}
        discardError={discardError}
      />
    </div>
  );
}

/** Opens the pull request on GitHub in a new tab. */
function openOnGitHub(url: string | null) {
  if (url?.startsWith('https://github.com/')) window.open(url, '_blank', 'noopener,noreferrer');
}

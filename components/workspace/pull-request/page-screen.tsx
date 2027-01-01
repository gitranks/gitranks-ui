import type { Route } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import type { ReactNode } from 'react';

import { ApproveView } from './approve-view';
import { OwnOpenedPage } from './own-opened-page';
import { fixPageUrlOf, pullRequestLinksOf } from './page-links';
import { gate, type PageParams, pageOf, pagePathOf, paramOf, type Query, Unavailable, withQuery } from './page-read';
import { type PullRequestOps, PullRequestPageView } from './page-view';
import { PrNotesPanel } from './pr-notes';
import { ProofSection } from './proof-section';
import { ApproveUnavailable } from '@/components/workspace/pr-parts/approve-card';
import { WorkspaceSignIn } from '@/components/workspace/shell/workspace-sign-in';
import { viewerLogin } from '@/lib/auth/viewer';
import { learnLessonPath } from '@/lib/learn/learn-links';
import { SITE_URL } from '@/lib/seo/site';
import type { ContributeAttemptDetail } from '@/lib/workspace/contribute.types';
import { RESUME_PARAM } from '@/lib/workspace/grant/grant-resume';
import { orgAccessOf } from '@/lib/workspace/grant/org-access';
import {
  type IssueRef,
  pullRequestByAttemptPath,
  pullRequestPath,
  pullRequestWalkthroughPath,
} from '@/lib/workspace/paths';
import { loadAttempt, loadPrNotes, loadRepliesWaiting } from '@/lib/workspace/pull-request/attempt.data';
import type { WalkthroughSendBack } from '@/lib/workspace/pull-request/blocked-walkthrough';
import { failedRepliesOf, refusedRepliesWarningOf, takenWarningOf } from '@/lib/workspace/pull-request/press-warnings';
import { proofBoxWordsOf, proofShownOf } from '@/lib/workspace/pull-request/proof-shown';
import {
  loadBlockedWalkthroughs,
  loadFlaggedFiles,
  loadOwnOpened,
  loadPullRequestApproval,
  loadPullRequestPage,
  loadTimelineSwitch,
  PART_READ_MS,
  pullRequestRefOf,
} from '@/lib/workspace/pull-request/pull-request.data';
import { approveVersionOf, coAuthorLineOf } from '@/lib/workspace/pull-request/pull-request-approve';
import { type BoxEnding, endingOf } from '@/lib/workspace/pull-request/pull-request-ending';
import type { PullRequestPage } from '@/lib/workspace/pull-request/pull-request-page.types';
import { reviewReasonLineOf } from '@/lib/workspace/pull-request/review-reason';
import { ownAgentChangesOf } from '@/lib/workspace/session/attempt-format';
import type { PullRequestRef } from '@/types/generated/graphql';

/** The run a round's send-back goes to: the one under way, else the newest. */
const runIdOf = (first: ContributeAttemptDetail) =>
  first.followUps?.currentAttemptId ?? first.followUps?.history?.at(-1)?.attemptId ?? null;

/** What "Try again" starts again: a fix stopped before its pull request, or a round stopped at the person's limit. */
function retryIdOf(page: PullRequestPage, first: ContributeAttemptDetail): string | null {
  if (page.box !== 'STOPPED') return null;
  if (page.number === null) return first.retry ? first.attemptId : null;
  return page.stoppedAtLimit ? (first.followUps?.history?.at(-1)?.attemptId ?? null) : null;
}

/** How long a read that only adds a part to the page may take: past it, the page is drawn without that part. */
const PART_MS = 2500;

/** A read that only adds a part: null when it fails or is late, so it never holds the page. */
function part<T>(read: Promise<T>): Promise<T | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<null>((resolve) => {
    timer = setTimeout(() => resolve(null), PART_MS);
  });
  return Promise.race([read.catch(() => null), late]).finally(() => clearTimeout(timer));
}

/** Whether a walkthrough that waits for another pass can go back to the person's own agent. */
function walkthroughSendBackOf(first: ContributeAttemptDetail): WalkthroughSendBack {
  if (!ownAgentChangesOf(first)) return 'no';
  return (first.sendBacksLeft ?? 0) > 0 ? 'yes' : 'none-left';
}

/**
 * Approve, for the issue's newest fix while it waits for it: what is sent, the change and the agent's checks, drawn in
 * the box's place. Null when its read fails or the fix no longer waits: the page's own box says where it stands then.
 */
async function approveOf({
  first,
  page,
  refInput,
  ref,
  base,
  resume,
  ending,
}: {
  first: ContributeAttemptDetail;
  page: PullRequestPage;
  refInput: PullRequestRef;
  ref: IssueRef;
  base: Route;
  resume: string | null;
  ending: BoxEnding | null;
}) {
  const [approval, flagged] = await Promise.all([loadPullRequestApproval(refInput), loadFlaggedFiles(first.attemptId)]);
  // Its read lost, or the fix moved on between the two reads: the box's own links would lead to this card, so the card
  // says so, with the reload.
  if (!approval) return <ApproveUnavailable href={base} />;
  const learn = page.made === 'LEARN';
  const bounced = ending?.kind === 'bounced' ? `${ending.text} Nothing reached GitHub, and your text is kept.` : null;
  const reason = [bounced, reviewReasonLineOf(first, { flaggedSaid: !!flagged?.files.length })]
    .filter(Boolean)
    .join(' ');
  return (
    <ApproveView
      key={approveVersionOf(approval, first.patch)}
      refInput={refInput}
      attemptId={first.attemptId}
      approvePath={base}
      resume={resume}
      sendBack={ownAgentChangesOf(first) && (first.sendBacksLeft ?? 0) > 0}
      made={page.made}
      issueNumber={page.issueNumber}
      approval={approval}
      result={first.result}
      patch={first.patch}
      flagged={flagged}
      held={first.reviewReason === 'flagged_files'}
      reason={reason || null}
      titleRule={first.conventions?.title}
      coAuthor={coAuthorLineOf(first)}
      links={{
        walkthrough: learn ? pullRequestWalkthroughPath(ref) : null,
        answers: learn ? pullRequestWalkthroughPath(ref) : null,
        lesson: approval.lessonLater ? learnLessonPath(approval.lessonLater.slug) : null,
      }}
    />
  );
}

/**
 * The pull request's page for its address: the issue's newest fix, an earlier attempt's (`attemptId`), or one of its
 * runs (`runId`), which opens the page at the run's round. An address in another spelling moves to the current one, a
 * run of another fix to its own page. A pull request the person's own agent opened has its own short page.
 */
export async function PullRequestPageScreen({
  params,
  searchParams,
  takeDown,
}: {
  params: Promise<PageParams & { runId?: string }>;
  searchParams: Promise<Query>;
  /** Learn's "Take the walkthrough down" for a fix made with it, from the route; asked once the pull request is open. */
  takeDown: (attemptId: string) => Promise<ReactNode>;
}) {
  const [query, route] = await Promise.all([searchParams, params]);
  const { runId } = route;
  const gated = await gate({ path: pagePathOf(route), query });
  if (!gated) return <WorkspaceSignIn what="contribution" />;
  const read = await pageOf(params);
  if (read.kind === 'unread') return <Unavailable />;
  if (read.kind === 'move') redirect(withQuery(pullRequestPath(read.ref, runId ? { run: runId } : undefined), query));
  const { first, earlier, base } = read;
  /** An earlier attempt's page says so above, with the way to the latest. */
  const framed = (page: ReactNode) =>
    earlier ? (
      <>
        <p className="mx-auto m-0 w-full max-w-4xl text-sm text-muted-foreground" data-earlier="">
          An earlier attempt on this issue.{' '}
          <Link href={earlier.latest} prefetch={false} className="font-semibold text-link hover:underline">
            See the latest →
          </Link>
        </p>
        {page}
      </>
    ) : (
      page
    );
  if (first.openedBy === 'AGENT' && first.pullRequest) {
    // Without the page's own read a stop by a maintainer is not known: then nothing is said of what it needs.
    const [own, state] = await Promise.all([
      loadOwnOpened(),
      loadPullRequestPage(pullRequestRefOf(read.repo, read.issue, first.attemptId), PART_READ_MS),
    ]);
    return framed(
      <OwnOpenedPage
        repo={read.repo}
        issue={read.issue}
        title={first.title?.trim() || `${read.repo} #${read.issue}`}
        pullRequest={first.pullRequest}
        waits={(state && own?.opened.get(first.attemptId)) || null}
        complete={!!state && !!own?.complete}
        stopped={state?.box === 'STOPPED'}
        now={new Date()}
      />,
    );
  }

  let openRound: number | null = null;
  if (runId) {
    const run = await loadAttempt(runId).catch(() => undefined);
    if (run === undefined) return <Unavailable />;
    if (run === null) notFound();
    // Whose run it is may not have been read: the page stays, at no round (a move would come back here).
    if (run.kind !== 'FOLLOW_UP' || (run.followUpOf !== undefined && run.followUpOf?.attemptId !== first.attemptId)) {
      redirect(withQuery(pullRequestByAttemptPath(runId), query));
    }
    openRound = run.round?.round ?? null;
  }

  const refInput = pullRequestRefOf(read.repo, read.issue, first.attemptId);
  const [page, login] = await Promise.all([loadPullRequestPage(refInput), viewerLogin()]);
  if (page === undefined) return <Unavailable />;
  if (page === null) notFound();

  const prId = first.pullRequest?.prId ?? null;
  const kinds = new Set(page.onlyYou.map(({ kind }) => kind));
  const open = page.number !== null;
  const [timeline, waiting, current, prNotes, blocked, takeDownPart] = await Promise.all([
    open ? loadTimelineSwitch(first.attemptId) : null,
    kinds.has('replies_failed') || kinds.has('bot_blocked') ? loadRepliesWaiting() : undefined,
    kinds.has('bot_blocked') && first.followUps?.currentAttemptId
      ? loadAttempt(first.followUps.currentAttemptId).catch(() => undefined)
      : undefined,
    first.pullRequest ? part(loadPrNotes(first.attemptId)) : null,
    page.made === 'LEARN' && page.box === 'WALKTHROUGH' ? loadBlockedWalkthroughs() : null,
    page.made === 'LEARN' && open && !earlier ? part(takeDown(first.attemptId)) : null,
  ]);
  const now = new Date();
  const latest = !earlier;
  const ending = endingOf(first);
  const approve =
    latest && page.box === 'APPROVE'
      ? await approveOf({
          first,
          page,
          refInput,
          ref: { repo: read.repo, issue: read.issue },
          base,
          resume: paramOf(query, RESUME_PARAM),
          ending,
        })
      : null;
  const failed = failedRepliesOf(waiting, prId);
  const ops: PullRequestOps = {
    attemptId: first.attemptId,
    prId: page.number !== null && page.box !== 'MERGED' ? prId : null,
    runId: runIdOf(first),
    walkthroughSendBack: walkthroughSendBackOf(first),
    retryId: retryIdOf(page, first),
    discard: latest && page.number === null && !['STOPPED', 'DISCARDED', 'CLOSED'].includes(page.box),
    failedReplies: failed.length
      ? { runId: failed[0].attemptId, draftIds: failed.map((reply) => reply.draftId) }
      : null,
    timeline:
      timeline && page.number !== null
        ? { nameWithOwner: page.repo, number: page.number, shown: timeline.shown }
        : null,
    returnTo: base,
  };
  const replies = waiting?.filter((reply) => reply.prId === prId);
  const asksProof = page.onlyYou.find(({ kind }) => kind === 'bot_blocked');
  const proof = asksProof
    ? proofShownOf({
        view: gated.view,
        first,
        current: current ?? undefined,
        shown: first,
        replies,
        prNotes: prNotes ?? undefined,
        now,
      })
    : null;
  return framed(
    <PullRequestPageView
      page={page}
      now={now}
      refInput={refInput}
      links={pullRequestLinksOf(page, { latest, login })}
      fixUrl={fixPageUrlOf(page, SITE_URL)}
      ops={ops}
      openRound={openRound}
      walkthroughBlocked={blocked?.get(first.attemptId) ?? null}
      ending={ending}
      approve={approve}
      reason={reviewReasonLineOf(first)}
      warnings={{ retry: takenWarningOf(first), retryReplies: refusedRepliesWarningOf(failed, first, orgAccessOf()) }}
      maintainers={prNotes?.notes.length ? <PrNotesPanel notes={prNotes} /> : null}
      takeDown={takeDownPart}
      proof={
        proof && proof.kind !== 'held' ? (
          <ProofSection shown={proof} view={gated.view} first={first} current={current ?? undefined} now={now} />
        ) : null
      }
      proofWords={asksProof ? proofBoxWordsOf(proof, asksProof.url, !!first.proof?.ask) : null}
    />,
  );
}

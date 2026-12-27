import 'server-only';

import { type BlockedWalkthroughs, blockedWalkthroughsOf } from './blocked-walkthrough';
import { type FlaggedFiles, flaggedFilesOf } from './flagged-files';
import { maybeOwnOpened, type OwnOpenedRead, ownOpenedOf, withOwnOpened } from './own-opened';
import type {
  PullRequestApproval,
  PullRequestList,
  PullRequestListWithMerged,
  PullRequestPage,
} from './pull-request-page.types';
import { pullRequestApprovalOf, pullRequestListOf, pullRequestPageOf, pullRequestsMergedOf } from './pull-request-read';
import { viewerLogin } from '@/lib/auth/viewer';
import { graphqlDirect, graphqlDirectPartial } from '@/lib/graphql/graphql-direct';
import { logTextOf, readFaultOf } from '@/lib/graphql/read-fault';
import {
  AttemptFlaggedFilesDocument,
  AttemptTimelineHideableDocument,
  BlockedWalkthroughReasonsDocument,
  NeedsYouKindsDocument,
  OwnOpenedPullRequestsDocument,
  PullRequestApprovalDocument,
  PullRequestListDocument,
  PullRequestListMergedDocument,
  PullRequestPageDocument,
} from '@/lib/workspace/graphql/pull-request.generated';
import type { PullRequestRef } from '@/types/generated/graphql';

/*
 * The person's own reads of a pull request's page, Approve and their list: never kept, each asked as the session's
 * user. Each answers `undefined` when the API did not answer (an older API without the read, a failure, or no answer
 * within its time limit), which the page says as "did not load", and null when the API says there is nothing of the
 * person's to show. A slow answer never holds the page. A page's own read that did not load is logged with the fix and
 * what went wrong (`readFaultOf`), so its "did not load" can be traced.
 */

/** How long a page's own read may take: past it, the page says it did not load. */
const PAGE_READ_MS = 8000;
/** How long a read that only adds to the page may take: past it, the page is drawn without it. */
export const PART_READ_MS = 2500;

/** A fix of the person's by its issue and first attempt, as the API takes it. */
export function pullRequestRefOf(repo: string, issue: number, attempt: string | null): PullRequestRef {
  const [owner = '', name = ''] = repo.split('/');
  return { owner, repo: name, issue, attempt };
}

/** The fix as a log line names it: the repo, the issue and the attempt (public names, nothing of the person). */
const fixOf = (ref: PullRequestRef) =>
  logTextOf(`${ref.owner}/${ref.repo}#${ref.issue}${ref.attempt ? ` (${ref.attempt})` : ''}`, FIX_LENGTH);
/** The longest fix a log line names. */
const FIX_LENGTH = 200;

const as = async (limitMs = PAGE_READ_MS) => {
  const githubLogin = await viewerLogin();
  return githubLogin ? { source: 'ssr' as const, githubLogin, signal: AbortSignal.timeout(limitMs) } : null;
};

/** The page of one fix of the person's; null when it is not theirs. */
export async function loadPullRequestPage(
  ref: PullRequestRef,
  limitMs?: number,
): Promise<PullRequestPage | null | undefined> {
  const options = await as(limitMs);
  if (!options) return undefined;
  try {
    const { pullRequestPage } = await graphqlDirect(PullRequestPageDocument, { ref }, options);
    if (pullRequestPage === null || pullRequestPage === undefined) return null;
    const page = pullRequestPageOf(pullRequestPage);
    if (!page) console.warn(`Pull request page not drawn for ${fixOf(ref)}: an answer it cannot read`);
    return page ?? undefined;
  } catch (error) {
    console.warn(`Pull request page read failed for ${fixOf(ref)}: ${readFaultOf(error)}`);
    return undefined;
  }
}

/** What Approve needs; null when the fix is not theirs or does not wait for its approval. */
export async function loadPullRequestApproval(ref: PullRequestRef): Promise<PullRequestApproval | null | undefined> {
  const options = await as();
  if (!options) return undefined;
  try {
    const { pullRequestApproval } = await graphqlDirect(PullRequestApprovalDocument, { ref }, options);
    if (pullRequestApproval === null || pullRequestApproval === undefined) return null;
    const approval = pullRequestApprovalOf(pullRequestApproval);
    if (!approval) console.warn(`Approve not drawn for ${fixOf(ref)}: an answer it cannot read`);
    return approval ?? undefined;
  } catch (error) {
    console.warn(`Approve read failed for ${fixOf(ref)}: ${readFaultOf(error)}`);
    return undefined;
  }
}

/** The person's pull requests, or 20 more of "Ended" after a cursor. */
export async function loadPullRequestList(after: string | null = null): Promise<PullRequestList | undefined> {
  const options = await as();
  if (!options) return undefined;
  try {
    const { pullRequestList } = await graphqlDirect(PullRequestListDocument, { after }, options);
    return pullRequestListOf(pullRequestList) ?? undefined;
  } catch {
    return undefined;
  }
}

/**
 * The first page of the person's list with their newest merged pull request, for Contribute home, in one read.
 * `undefined` when it fails, so the boxes that read it say they could not.
 */
export async function loadPullRequestListWithMerged(): Promise<PullRequestListWithMerged | undefined> {
  const options = await as();
  if (!options) return undefined;
  try {
    const { pullRequestList } = await graphqlDirect(PullRequestListMergedDocument, undefined, options);
    const list = pullRequestListOf(pullRequestList);
    return list ? { ...list, merged: pullRequestsMergedOf(pullRequestList?.merged) } : undefined;
  } catch {
    return undefined;
  }
}

/**
 * The public page of a fix the person may hide or show again: only when its approval carried that choice, with whether
 * it shows now. Null on any failure, past its time limit, and against an API that does not say: the line is then left
 * out.
 */
export async function loadTimelineSwitch(attemptId: string): Promise<{ shown: boolean } | null> {
  const options = await as(PART_READ_MS);
  if (!options) return null;
  try {
    const { contributeAttempt } = await graphqlDirect(AttemptTimelineHideableDocument, { id: attemptId }, options);
    const timeline = contributeAttempt?.timeline;
    if (timeline?.eligible !== true || timeline.hideable !== true) return null;
    return { shown: timeline.shown === true };
  } catch {
    return null;
  }
}

/**
 * The change's files to look at before sending (a lockfile, CI configuration, a binary file) and the ones the person left
 * out, for Approve. Null when the API does not answer it in time, or answers for another attempt: Approve is drawn
 * without the notice.
 */
export async function loadFlaggedFiles(attemptId: string): Promise<FlaggedFiles | null> {
  const options = await as(PART_READ_MS);
  if (!options) return null;
  try {
    const { contributeAttempt } = await graphqlDirect(AttemptFlaggedFilesDocument, { id: attemptId }, options);
    return contributeAttempt?.attemptId === attemptId ? flaggedFilesOf(contributeAttempt) : null;
  } catch {
    return null;
  }
}

/**
 * The person's walkthroughs that wait for another pass by their agent, by the fix's first attempt, each with its
 * reason. One read with the reasons; only when it fails (an API without them), the same read without them, so the
 * title and the button still show. Each has its own time limit; null when neither answers (the rows and the page stay
 * as their own reads say).
 */
export async function loadBlockedWalkthroughs(): Promise<BlockedWalkthroughs | null> {
  const read = async (document: typeof NeedsYouKindsDocument | typeof BlockedWalkthroughReasonsDocument) => {
    const options = await as(PART_READ_MS);
    if (!options) return undefined;
    return graphqlDirect(document, undefined, options).then(
      (data) => data.contributeNeedsYou ?? null,
      () => undefined,
    );
  };
  const withReasons = await read(BlockedWalkthroughReasonsDocument);
  if (withReasons !== undefined) return blockedWalkthroughsOf(withReasons, withReasons);
  const kinds = await read(NeedsYouKindsDocument);
  return kinds === undefined ? null : blockedWalkthroughsOf(kinds);
}

/**
 * The person's newest pull requests that their own agent opened, by attempt, each with what it needs. Null when the API
 * does not answer in time: the rows and the page are then as their own reads say.
 */
export async function loadOwnOpened(): Promise<OwnOpenedRead | null> {
  try {
    const options = await as(PART_READ_MS);
    if (!options) return null;
    const { data } = await graphqlDirectPartial(OwnOpenedPullRequestsDocument, undefined, options);
    return ownOpenedOf(data);
  } catch {
    return null;
  }
}

/**
 * The list with the pull requests the person's own agent opened marked, asked only when a row may be one. `read`: the
 * read a page started beside its list, so nobody waits for one after the other.
 */
export async function markOwnOpened<List extends Pick<PullRequestList, 'rows'>>(
  list: List,
  read?: ReturnType<typeof loadOwnOpened>,
): Promise<List> {
  return list.rows.some(maybeOwnOpened) ? withOwnOpened(list, await (read ?? loadOwnOpened())) : list;
}

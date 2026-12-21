import 'server-only';

import { cache } from 'react';

import { groupOf, withGroupsOf } from './attempt-groups';
import { byAttemptId, settled, withFields } from './attempt-merge';
import { viewerLogin } from '@/lib/auth/viewer';
import { graphqlDirect, graphqlDirectPartial } from '@/lib/graphql/graphql-direct';
import { logTextOf, readFaultOf } from '@/lib/graphql/read-fault';
import type {
  ContributeAttempt,
  ContributeAttemptDetail,
  ContributeReplyWaiting,
} from '@/lib/workspace/contribute.types';
import { contributeErrorOf } from '@/lib/workspace/errors';
import { ContributeAttemptsOwnAgentDocument } from '@/lib/workspace/graphql/agent.generated';
import {
  ContributeAttemptByIssueDocument,
  ContributeAttemptDocument,
  ContributeAttemptRefDocument,
  ContributeAttemptRepliesDocument,
  ContributeAttemptRunsDocument,
  ContributeAttemptsDocument,
  ContributeAttemptsLearnDocument,
  type ContributeAttemptsQuery,
  ContributeAttemptTermsDocument,
} from '@/lib/workspace/graphql/attempt.generated';
import {
  ContributeAttemptsFollowUpsDocument,
  ContributeAttemptsMovesDocument,
  ContributeRepliesWaitingDocument,
  ContributeRepliesWaitingPlanDocument,
} from '@/lib/workspace/graphql/follow-ups.generated';
import {
  ContributePrNotesDocument,
  type ContributePrNotesFieldsFragment,
} from '@/lib/workspace/graphql/maintainer.generated';
import type { ByAttemptRead, IssueAttemptRef } from '@/lib/workspace/session/by-attempt';
import { withReplyPlansOf } from '@/lib/workspace/session/one-comment';
import { ContributeUnavailableError } from '@/lib/workspace/unavailable';
import type { ContributeAttemptState } from '@/types/generated/graphql';

/** The longest address part (an issue, an attempt id) a log line keeps: it comes from the page's URL. */
const ADDRESS_LENGTH = 120;

/**
 * The attempt an address by attempt names, as far as it needs: a run or a first attempt, Fix or Learn, its issue and
 * its first attempt. Null signed out, or when the API does not find it for the viewer; `undefined` when the read failed.
 */
export async function loadAttemptRef(attemptId: string): Promise<ByAttemptRead | null | undefined> {
  const githubLogin = await viewerLogin();
  if (!githubLogin || !/^[\w-]{1,64}$/.test(attemptId)) return null;
  try {
    const { contributeAttempt } = await graphqlDirect(
      ContributeAttemptRefDocument,
      { id: attemptId },
      { source: 'ssr', githubLogin },
    );
    return contributeAttempt ? { ...contributeAttempt, mode: contributeAttempt.mode ?? undefined } : null;
  } catch {
    return undefined;
  }
}

/**
 * The viewer's newest first attempt on an issue, by the address's repo and number: its id and side, the repo's current
 * name and the earlier attempts. Null signed out, for an address that names no issue of the viewer's (or a repo name
 * GitHub does not allow); `undefined` when the read failed. Read once per request: the page's layout and its session
 * both ask.
 */
export const loadIssueAttempt = cache(
  async (owner: string, repo: string, number: number): Promise<IssueAttemptRef | null | undefined> => {
    const githubLogin = await viewerLogin();
    if (!githubLogin || !Number.isSafeInteger(number) || number < 1 || number > 2_147_483_647) return null;
    try {
      const { contributeAttemptRef } = await graphqlDirect(
        ContributeAttemptByIssueDocument,
        { owner, repo, number },
        { source: 'ssr', githubLogin },
      );
      return contributeAttemptRef ?? null;
    } catch (error) {
      const issue = logTextOf(`${owner}/${repo}#${number}`, ADDRESS_LENGTH);
      console.warn(`Pull request's issue read failed for ${issue}: ${readFaultOf(error)}`);
      return undefined;
    }
  },
);

/** The signed-in user's attempts, newest first, optionally in one state; `undefined` when the API does not answer. */
export async function loadAttempts(
  state?: ContributeAttemptState,
  first = 20,
): Promise<ContributeAttempt[] | undefined> {
  const githubLogin = await viewerLogin();
  if (!githubLogin) return undefined;

  const variables = { first, ...(state ? { state } : {}) };
  const options = { source: 'ssr' as const, githubLogin };
  return attemptsOf(
    await Promise.allSettled([
      graphqlDirect(ContributeAttemptsDocument, variables, options),
      graphqlDirect(ContributeAttemptsFollowUpsDocument, variables, options),
      graphqlDirect(ContributeAttemptsOwnAgentDocument, variables, options),
      graphqlDirect(ContributeAttemptsMovesDocument, variables, options),
      graphqlDirect(ContributeAttemptsLearnDocument, variables, options),
    ]),
  );
}

type AttemptRows = { contributeAttempts?: ({ attemptId: string } & object)[] | null };

/** The attempts of the first read, with the fields of the others merged in; `undefined` when the first failed. */
function attemptsOf([main, ...extras]: [
  PromiseSettledResult<ContributeAttemptsQuery>,
  ...PromiseSettledResult<AttemptRows>[],
]): ContributeAttempt[] | undefined {
  const attempts = settled(main)?.contributeAttempts;
  if (!attempts) return undefined;
  const rows = extras.map((extra) => byAttemptId(settled(extra)?.contributeAttempts));
  return attempts.map((attempt) =>
    rows.reduce<ContributeAttempt>((merged, row) => withFields(merged, row.get(attempt.attemptId)), attempt),
  );
}

/**
 * The reply drafts the user can approve now, oldest first; `undefined` when the API does not answer them. Read once per
 * request: a contribution's layout and its page share it.
 */
export const loadRepliesWaiting = cache(async (): Promise<ContributeReplyWaiting[] | undefined> => {
  const githubLogin = await viewerLogin();
  if (!githubLogin) return undefined;
  try {
    const options = { source: 'ssr' as const, githubLogin };
    // Each reply's plan (one comment, the run's first reply, held back): read on its own, left out when not answered.
    const plans = Promise.resolve(graphqlDirect(ContributeRepliesWaitingPlanDocument, undefined, options)).catch(
      () => undefined,
    );
    const { contributeRepliesWaiting } = await graphqlDirect(ContributeRepliesWaitingDocument, undefined, options);
    if (!Array.isArray(contributeRepliesWaiting)) return undefined;
    return withReplyPlansOf(contributeRepliesWaiting, (await plans)?.contributeRepliesWaiting);
  } catch {
    return undefined;
  }
});

/**
 * One of the signed-in user's attempts, for the review: null when there is none for them (not theirs, signed out or
 * hidden), which the page answers with a 404; `undefined` when the API does not answer the review yet. An outage throws
 * `ContributeUnavailableError`. Read once a request: the contribution's layout and its page both read it.
 */
export const loadAttempt = cache(readAttempt);

async function readAttempt(id: string): Promise<ContributeAttemptDetail | null | undefined> {
  const githubLogin = await viewerLogin();
  if (!githubLogin) return null;

  const options = { source: 'ssr' as const, githubLogin };
  const review = graphqlDirect(ContributeAttemptDocument, { id }, options);
  // Read beside the review: a part that fails is left out, and the page stays.
  const groups = Promise.allSettled([
    graphqlDirectPartial(ContributeAttemptRepliesDocument, { id }, options),
    graphqlDirectPartial(ContributeAttemptRunsDocument, { id }, options),
    graphqlDirectPartial(ContributeAttemptTermsDocument, { id }, options),
  ]);
  try {
    const { contributeAttempt: read } = await review;
    if (!read) return read;
    const [replies, runs, terms] = await groups;
    return withGroupsOf(
      read,
      readGroup('ContributeAttemptReplies', replies, read.attemptId),
      readGroup('ContributeAttemptRuns', runs, read.attemptId),
      readGroup('ContributeAttemptTerms', terms, read.attemptId),
    );
  } catch (failure) {
    const { error } = contributeErrorOf(failure);
    if (error === 'NOT_FOUND' || error === 'SIGNED_OUT' || error === 'INVALID') return null;
    if (error === 'NOT_AVAILABLE_YET') return undefined;
    console.warn(`Attempt read failed for ${logTextOf(id, ADDRESS_LENGTH)}: ${readFaultOf(failure)}`);
    throw new ContributeUnavailableError();
  }
}

/** What a group answered for the attempt, with a log line for the group when it is lost, else for each field not read. */
function readGroup<T extends { attemptId: string }>(
  operation: string,
  result: PromiseSettledResult<NonNullable<Parameters<typeof groupOf<T>>[0]>>,
  attemptId: string,
) {
  const { attempt, unread } = groupOf(settled(result), attemptId);
  if (!attempt) console.warn(`Attempt read lost: ${operation}`);
  for (const field of unread) console.warn(`Attempt field not read: ${operation}.${field}`);
  return attempt;
}

/**
 * The maintainers' say on the user's PR (any attempt of it): a stop, and the "this PR helped" notes; `undefined` when
 * the API does not answer it, which leaves the rest of the page. Read once per request and attempt.
 */
export const loadPrNotes = cache(async (attemptId: string): Promise<ContributePrNotesFieldsFragment | undefined> => {
  const githubLogin = await viewerLogin();
  if (!githubLogin) return undefined;
  try {
    const read = await graphqlDirect(ContributePrNotesDocument, { attemptId }, { source: 'ssr', githubLogin });
    return read.contributePrNotes ?? undefined;
  } catch {
    return undefined;
  }
});

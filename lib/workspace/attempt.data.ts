import 'server-only';

import { cache } from 'react';

import {
  byAttemptId,
  settled,
  withCheckNotesOf,
  withConventionsOf,
  withFields,
  withFollowUpFlow,
  withMovesOf,
} from './attempt-merge';
import type { ByAttemptRead, IssueAttemptRef } from './by-attempt';
import type { ContributeAttempt, ContributeAttemptDetail, ContributeReplyWaiting } from './contribute.types';
import { contributeErrorOf } from './errors';
import { ContributeAttemptOwnAgentDocument, ContributeAttemptsOwnAgentDocument } from './graphql/agent.generated';
import {
  ContributeAttemptBodyUpdateDocument,
  ContributeAttemptByIssueDocument,
  ContributeAttemptCheckNotesDocument,
  ContributeAttemptCheckStopDocument,
  ContributeAttemptClaimStepsDocument,
  ContributeAttemptConventionsDocument,
  ContributeAttemptDcoDocument,
  ContributeAttemptDecisionsDocument,
  ContributeAttemptDisclosureDocument,
  ContributeAttemptDocument,
  ContributeAttemptHoldDocument,
  ContributeAttemptLearnDocument,
  ContributeAttemptRefDocument,
  ContributeAttemptRepoRulesDocument,
  ContributeAttemptRetryDocument,
  ContributeAttemptReviewReasonDocument,
  ContributeAttemptSubmitClockDocument,
  ContributeAttemptsDocument,
  ContributeAttemptsLearnDocument,
  type ContributeAttemptsQuery,
  ContributeAttemptTimelineDocument,
} from './graphql/attempt.generated';
import {
  ContributeAttemptFollowUpFlowDocument,
  ContributeAttemptFollowUpsDocument,
  ContributeAttemptMovesDocument,
  ContributeAttemptOneCommentFirstDocument,
  ContributeAttemptRepliesPlanDocument,
  ContributeAttemptsFollowUpsDocument,
  ContributeAttemptsMovesDocument,
  ContributeRepliesWaitingDocument,
  ContributeRepliesWaitingPlanDocument,
} from './graphql/follow-ups.generated';
import { ContributePrNotesDocument, type ContributePrNotesFieldsFragment } from './graphql/maintainer.generated';
import { ContributeAttemptProofDocument } from './graphql/proof.generated';
import { withRepliesPlanOf, withReplyPlansOf } from './one-comment';
import { ContributeUnavailableError } from './unavailable';
import { viewerLogin } from '@/lib/auth/viewer';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import { logTextOf, readFaultOf } from '@/lib/graphql/read-fault';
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
  // The follow-up fields are read beside the review, and left out when the API does not answer them.
  const followUps = Promise.resolve(graphqlDirect(ContributeAttemptFollowUpsDocument, { id }, options)).catch(
    () => undefined,
  );
  const ownAgent = Promise.resolve(graphqlDirect(ContributeAttemptOwnAgentDocument, { id }, options)).catch(
    () => undefined,
  );
  const reviewReason = Promise.resolve(graphqlDirect(ContributeAttemptReviewReasonDocument, { id }, options)).catch(
    () => undefined,
  );
  // A hold's source and the issue's first-timers label (autopilot limits); left out when not answered.
  const hold = Promise.resolve(graphqlDirect(ContributeAttemptHoldDocument, { id }, options)).catch(() => undefined);
  // The submission's step clock, for the stepper's durations; left out when the API does not answer it.
  const clock = Promise.resolve(graphqlDirect(ContributeAttemptSubmitClockDocument, { id }, options)).catch(
    () => undefined,
  );
  // The follow-up flow's fields (the threads, the checks in a word, the rounds); left out when not answered.
  const flow = Promise.resolve(graphqlDirect(ContributeAttemptFollowUpFlowDocument, { id }, options)).catch(
    () => undefined,
  );
  // Whether the repo requires a DCO sign-off; left out when not answered.
  const dco = Promise.resolve(graphqlDirect(ContributeAttemptDcoDocument, { id }, options)).catch(() => undefined);
  // The PR's footer and co-author as the API writes them; left out when not answered.
  const disclosure = Promise.resolve(graphqlDirect(ContributeAttemptDisclosureDocument, { id }, options)).catch(
    () => undefined,
  );
  // Whether the check ran out; left out when not answered.
  const checkStop = Promise.resolve(graphqlDirect(ContributeAttemptCheckStopDocument, { id }, options)).catch(
    () => undefined,
  );
  // Whether the stop can be tried again, and how, with the no-go's release; left out when not answered.
  const retry = Promise.resolve(graphqlDirect(ContributeAttemptRetryDocument, { id }, options)).catch(() => undefined);
  // The agent's go/no-go and its brief; left out when not answered.
  const decisions = Promise.resolve(graphqlDirect(ContributeAttemptDecisionsDocument, { id }, options)).catch(
    () => undefined,
  );
  // The repo's PR conventions, the open PR's fixes, and the agent's proposed title; left out when not answered.
  const conventions = Promise.resolve(graphqlDirect(ContributeAttemptConventionsDocument, { id }, options)).catch(
    () => undefined,
  );
  // A run that ended with its number and outcome, and when the last run ended; left out when not answered.
  const moves = Promise.resolve(graphqlDirect(ContributeAttemptMovesDocument, { id }, options)).catch(() => undefined);
  // A review bot's ask for proof and the user's own agent's proof; left out when not answered.
  const proof = Promise.resolve(graphqlDirect(ContributeAttemptProofDocument, { id }, options)).catch(() => undefined);
  // The repo's rules and the limits the attempt runs under there; left out when not answered.
  const repoRules = Promise.resolve(graphqlDirect(ContributeAttemptRepoRulesDocument, { id }, options)).catch(
    () => undefined,
  );
  // The claim's check, step by step; left out when not answered.
  const claimSteps = Promise.resolve(graphqlDirect(ContributeAttemptClaimStepsDocument, { id }, options)).catch(
    () => undefined,
  );
  // The failing checks that call nobody, and a run's verdicts on the failing checks; left out when not answered.
  const checkNotes = Promise.resolve(graphqlDirect(ContributeAttemptCheckNotesDocument, { id }, options)).catch(
    () => undefined,
  );
  // The run's replies plan (one comment, the org's refusal, the first reply in its thread); left out when not answered.
  const repliesPlan = Promise.resolve(graphqlDirect(ContributeAttemptRepliesPlanDocument, { id }, options)).catch(
    () => undefined,
  );
  // Whether the run's replies go straight to one comment, and why each went as a comment; left out when not answered.
  const oneCommentFirst = Promise.resolve(
    graphqlDirect(ContributeAttemptOneCommentFirstDocument, { id }, options),
  ).catch(() => undefined);
  // A follow-up run's new description for its pull request; left out when not answered.
  const bodyUpdate = Promise.resolve(graphqlDirect(ContributeAttemptBodyUpdateDocument, { id }, options)).catch(
    () => undefined,
  );
  // A first attempt's public timeline and its footer; left out when not answered.
  const timelineRead = Promise.resolve(graphqlDirect(ContributeAttemptTimelineDocument, { id }, options)).catch(
    () => undefined,
  );
  // A Learn attempt's mode and lesson state; left out when not answered.
  const learn = Promise.resolve(graphqlDirect(ContributeAttemptLearnDocument, { id }, options)).catch(() => undefined);
  try {
    const { contributeAttempt: read } = await review;
    if (!read) return read;
    const timed = (await clock)?.contributeAttempt;
    const contributeAttempt =
      timed?.attemptId === read.attemptId && read.submit && timed.submit?.step === read.submit.step
        ? { ...read, submit: { ...read.submit, ...timed.submit } }
        : read;
    const extra = (await followUps)?.contributeAttempt;
    const reason = (await reviewReason)?.contributeAttempt;
    // Why autopilot left it for the review, and when it became ready (the ready cards' order and wait run from it).
    const withFollowUps = withFields(
      reason?.attemptId === contributeAttempt.attemptId ? withFields(contributeAttempt, reason) : contributeAttempt,
      extra?.attemptId === contributeAttempt.attemptId ? extra : undefined,
    );
    const flowRead = (await flow)?.contributeAttempt;
    const withFlow = withRepliesPlanOf(
      withRepliesPlanOf(
        withFollowUpFlow(withFollowUps, flowRead?.attemptId === contributeAttempt.attemptId ? flowRead : undefined),
        (await repliesPlan)?.contributeAttempt,
      ),
      (await oneCommentFirst)?.contributeAttempt,
    );
    const dcoRead = (await dco)?.contributeAttempt;
    const withDco =
      dcoRead?.attemptId === contributeAttempt.attemptId && typeof dcoRead.dcoRequired === 'boolean'
        ? { ...withFlow, dcoRequired: dcoRead.dcoRequired }
        : withFlow;
    const disclosureRead = (await disclosure)?.contributeAttempt;
    const withDisclosure =
      disclosureRead?.attemptId === contributeAttempt.attemptId && typeof disclosureRead.prFooter === 'string'
        ? { ...withDco, prFooter: disclosureRead.prFooter, prCoAuthored: disclosureRead.prCoAuthored ?? null }
        : withDco;
    const timelineOwn = (await timelineRead)?.contributeAttempt;
    const withTimeline =
      timelineOwn?.attemptId === contributeAttempt.attemptId
        ? { ...withDisclosure, prFooterTimeline: timelineOwn.prFooterTimeline, timeline: timelineOwn.timeline }
        : withDisclosure;
    const stopRead = (await checkStop)?.contributeAttempt;
    const withStop =
      stopRead?.attemptId === contributeAttempt.attemptId && stopRead.checkLimit !== undefined
        ? { ...withTimeline, checkLimit: stopRead.checkLimit ?? null }
        : withTimeline;
    const retryRead = (await retry)?.contributeAttempt;
    const retryOwn = retryRead?.attemptId === contributeAttempt.attemptId ? retryRead : undefined;
    const withRetry = retryOwn && retryOwn.retry !== undefined ? { ...withStop, retry: retryOwn.retry } : withStop;
    const decisionsRead = (await decisions)?.contributeAttempt;
    const release = retryOwn?.goNoGo?.release;
    const withDecisions =
      decisionsRead?.attemptId === contributeAttempt.attemptId && decisionsRead.goNoGo !== undefined
        ? {
            ...withRetry,
            goNoGo:
              decisionsRead.goNoGo && release !== undefined
                ? { ...decisionsRead.goNoGo, release }
                : decisionsRead.goNoGo,
            brief: decisionsRead.brief ?? null,
          }
        : withRetry;
    const conventionsRead = (await conventions)?.contributeAttempt;
    const movesRead = (await moves)?.contributeAttempt;
    const withConventions = withMovesOf(
      withConventionsOf(
        withDecisions,
        conventionsRead?.attemptId === contributeAttempt.attemptId ? conventionsRead : undefined,
      ),
      movesRead?.attemptId === contributeAttempt.attemptId ? movesRead : undefined,
    );
    const proofRead = (await proof)?.contributeAttempt;
    const withProofOnly =
      proofRead?.attemptId === contributeAttempt.attemptId && proofRead.proof !== undefined
        ? { ...withConventions, proof: proofRead.proof }
        : withConventions;
    const rulesRead = (await repoRules)?.contributeAttempt;
    const withRules =
      rulesRead?.attemptId === contributeAttempt.attemptId && rulesRead.repoRules !== undefined
        ? { ...withProofOnly, repoRules: rulesRead.repoRules ?? null }
        : withProofOnly;
    const stepsRead = (await claimSteps)?.contributeAttempt;
    const withSteps =
      stepsRead?.attemptId === contributeAttempt.attemptId && Array.isArray(stepsRead.claimSteps)
        ? { ...withRules, claimSteps: stepsRead.claimSteps }
        : withRules;
    const withNotes = withCheckNotesOf(withSteps, (await checkNotes)?.contributeAttempt);
    const holdRead = (await hold)?.contributeAttempt;
    const withProof =
      holdRead?.attemptId === contributeAttempt.attemptId && holdRead.newcomersLabel !== undefined
        ? {
            ...withNotes,
            reviewReasonSource: holdRead.reviewReasonSource ?? null,
            newcomersLabel: holdRead.newcomersLabel ?? null,
          }
        : withNotes;
    const learnRead = (await learn)?.contributeAttempt;
    const withLearn =
      learnRead?.attemptId === contributeAttempt.attemptId && (learnRead.mode === 'LEARN' || learnRead.mode === 'FIX')
        ? {
            ...withProof,
            mode: learnRead.mode,
            learnActiveAt: learnRead.learnActiveAt ?? null,
            learnGatePassed: learnRead.learnGatePassed ?? null,
          }
        : withProof;
    const bodyRead = (await bodyUpdate)?.contributeAttempt;
    const withBody =
      bodyRead?.attemptId === contributeAttempt.attemptId && bodyRead.prBodyUpdate !== undefined
        ? { ...withLearn, prBodyUpdate: bodyRead.prBodyUpdate ?? null }
        : withLearn;
    const agent = (await ownAgent)?.contributeAttempt;
    if (agent?.attemptId !== contributeAttempt.attemptId) return withBody;
    const { result, ...fields } = agent;
    const merged = withFields(withBody, fields);
    return merged.result && result ? { ...merged, result: { ...merged.result, prTitle: result.prTitle } } : merged;
  } catch (failure) {
    const { error } = contributeErrorOf(failure);
    if (error === 'NOT_FOUND' || error === 'SIGNED_OUT' || error === 'INVALID') return null;
    if (error === 'NOT_AVAILABLE_YET') return undefined;
    console.warn(`Attempt read failed for ${logTextOf(id, ADDRESS_LENGTH)}: ${readFaultOf(failure)}`);
    throw new ContributeUnavailableError();
  }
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

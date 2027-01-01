import 'server-only';

import type { Route } from 'next';

import { learnStartConnectionOf, startPullRequestPathOf } from './start-page';
import type { StartPageIssueView, StartPageLimits, StartPageView } from './start-page.types';
import { viewerLogin } from '@/lib/auth/viewer';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import type { RequestSource } from '@/lib/signed-fetch';
import { loadOwnAgent } from '@/lib/workspace/agent/agent.data';
import { type ContributeActionResult, contributeErrorOf } from '@/lib/workspace/errors';
import { ContributeOnboardingDocument } from '@/lib/workspace/graphql/setup.generated';
import {
  StartPageAttemptDocument,
  type StartPageAttemptFieldsFragment,
  StartPageIssueDocument,
  StartPageLimitsDocument,
} from '@/lib/workspace/graphql/start-page.generated';
import { contributeMcpSignIn } from '@/lib/workspace/mcp/mcp-sign-in';
import { effectiveSettingOf } from '@/lib/workspace/settings/access-limits';
import { ownGoesOnOf } from '@/lib/workspace/start/limit-words';
import { ContributeUnavailableError } from '@/lib/workspace/unavailable';

type Reader = { source: RequestSource; githubLogin: string };

const NO_LIMITS: StartPageLimits = { openPrs: null, attempts: null };

/** The limits a `LIMIT_REACHED` names, as the settings, the account's limits and the scheduler's count give them. */
export async function limitsOf(reader: Reader): Promise<StartPageLimits> {
  try {
    const { contribute } = await graphqlDirect(StartPageLimitsDocument, undefined, reader);
    const contributor = contribute?.contributor;
    const settings = contributor?.settings;
    const limits = contributor?.limits;
    const held = (field: 'attemptsAtATime' | 'openPrsAtATime') =>
      settings
        ? effectiveSettingOf(settings, limits, field)
        : field === 'openPrsAtATime' && typeof limits?.openPrsEffective === 'number'
          ? limits.openPrsEffective
          : null;
    const prBound = contributor?.scheduleCounts?.prBound;
    const openLimit = held('openPrsAtATime');
    const count = typeof prBound === 'number' ? prBound : openLimit;
    return {
      openPrs:
        typeof openLimit === 'number' && typeof count === 'number'
          ? { count, limit: openLimit, ownGoesOn: ownGoesOnOf(count, limits) }
          : null,
      attempts: held('attemptsAtATime'),
    };
  } catch {
    return NO_LIMITS;
  }
}

/**
 * The Start page's answer for an issue, as `githubLogin`: whether it can be started, and the limit a `LIMIT_REACHED`
 * counts, read only then. A failed read of the limit leaves it null; a failed `startPageIssue` is the error. `answered`:
 * the answer read already (with the issue's mask, on an old address), which is then not asked again.
 */
export async function startPageViewOf(
  reader: Reader,
  repo: string,
  number: number,
  answered?: ContributeActionResult<StartPageIssueView['start']>,
): Promise<ContributeActionResult<StartPageIssueView>> {
  let start: StartPageIssueView['start'];
  if (answered) {
    if (!answered.ok) return answered;
    start = answered.data;
  } else {
    try {
      const { startPageIssue } = await graphqlDirect(StartPageIssueDocument, { repo, number }, reader);
      start = { ...startPageIssue, repo: startPageIssue.repo ?? repo, number: startPageIssue.number ?? number };
    } catch (failure) {
      return { ok: false, ...contributeErrorOf(failure) };
    }
  }
  const limits = start.refusal === 'LIMIT_REACHED' ? await limitsOf(reader) : NO_LIMITS;
  return { ok: true, data: { start, limits } };
}

/** The viewer's newest live attempt on the issue, any mode, as `githubLogin`; null while there is none. */
export async function startPageAttemptOf(
  reader: Reader,
  repo: string,
  number: number,
): Promise<ContributeActionResult<StartPageAttemptFieldsFragment | null>> {
  try {
    const { startPageAttempt } = await graphqlDirect(StartPageAttemptDocument, { repo, number }, reader);
    return { ok: true, data: startPageAttempt ?? null };
  } catch (failure) {
    return { ok: false, ...contributeErrorOf(failure) };
  }
}

/**
 * Whether the viewer was onboarded before this page: their agent's first call is then a token's first use, not the
 * onboarding stamp. Unanswered, taken as onboarded, so a stamp from before can never read as the agent calling now.
 */
export async function startPageOnboarded(reader: Reader): Promise<boolean> {
  try {
    const data = await graphqlDirect(ContributeOnboardingDocument, undefined, reader);
    const contributor = data?.contribute?.contributor;
    return contributor ? !!contributor.onboardedAt : true;
  } catch {
    return true;
  }
}

/** What the Start page renders: its view; the 404 (signed out, or closed to the viewer); or a move on. */
export type StartPageLoad =
  | { kind: 'view'; view: StartPageView }
  | { kind: 'not-found' }
  | { kind: 'claimed'; href: Route };

/** An issue the API would not take as named: the page says it can't be started here, as for one it won't show. */
const unavailable = (repo: string, number: number): StartPageIssueView => ({
  start: { repo, number, issue: null, refusal: 'UNAVAILABLE', limit: null, places: null, attempt: null },
  limits: NO_LIMITS,
});

/**
 * The Start page's reads for the viewer, once per request: the issue and what its refusal names, and the agent
 * (connected, and step 1's connect steps). The viewer's own attempt on the issue moves the page on to its pull request's
 * page (`claimed`). A failed read of the issue is the outage the page's error says; `answered` is the issue's answer
 * when the caller read it already.
 */
export async function loadStartPageView(
  ref: { repo: string; issue: number },
  answered?: ContributeActionResult<StartPageIssueView['start']>,
): Promise<StartPageLoad> {
  const githubLogin = await viewerLogin();
  if (!githubLogin) return { kind: 'not-found' };
  const reader = { source: 'ssr' as const, githubLogin };
  const [answer, ownAgent, onboarded, signIn] = await Promise.all([
    startPageViewOf(reader, ref.repo, ref.issue, answered),
    loadOwnAgent(),
    startPageOnboarded(reader),
    contributeMcpSignIn(Date.now()),
  ]);
  if (!answer.ok) {
    // Closed to the viewer, or an API that doesn't answer it yet: as Learn's other reads do, no page.
    if (answer.error === 'NOT_FOUND' || answer.error === 'SIGNED_OUT' || answer.error === 'NOT_AVAILABLE_YET') {
      return { kind: 'not-found' };
    }
    if (answer.error !== 'INVALID') throw new ContributeUnavailableError();
  }
  const issue = answer.ok ? answer.data : unavailable(ref.repo, ref.issue);
  if (issue.start.refusal === 'YOURS' && issue.start.attempt) {
    return { kind: 'claimed', href: startPullRequestPathOf(ref, issue) };
  }
  const tokens = ownAgent?.tokens;
  return {
    kind: 'view',
    view: {
      issue,
      connection: learnStartConnectionOf(tokens),
      agent: { onboarded, tokens, signIn },
      openedAt: new Date().toISOString(),
    },
  };
}

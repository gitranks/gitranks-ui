import 'server-only';

import { cache } from 'react';

import { ownAgentOf } from './agent.data';
import { settled } from './attempt-merge';
import {
  ContributeAutopilotDocument,
  ContributeAutopilotNoticeDocument,
  ContributeGrantDocument,
  ContributeLimitsDocument,
  ContributeMcpConnectionsDocument,
  ContributeOnboardingDocument,
  ContributeOverviewDocument,
  ContributeOwnAgentDocument,
  ContributeSidesDocument,
  ContributeSignsDocument,
} from './contribute.documents';
import type {
  ContributeAutopilot,
  ContributeLimits,
  ContributeScheduleCounts,
  ContributeSides,
  ContributeView,
} from './contribute.types';
import { loadFairUseNotices } from './fair-use.data';
import { isGrantAvailable } from './grant-availability';
import {
  ContributeActivityDocument,
  type ContributeActivityFieldsFragment,
  ContributeChangesDocument,
  ContributeNeedsYouCountDocument,
} from './graphql/activity.generated';
import { ContributeScheduleCountsDocument } from './graphql/overview.generated';
import { contributeMcpSignIn } from './mcp-sign-in';
import { ContributeUnavailableError } from './unavailable';
import { viewerLogin } from '@/lib/auth/viewer';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import { readFaultOf } from '@/lib/graphql/read-fault';
import type { ContributeOnboardedVia } from '@/types/generated/graphql';

/** The autopilot record with the newer fields the API answered; those it did not are left out. */
const autopilotOf = (
  autopilot: ContributeAutopilot,
  extra: Pick<ContributeAutopilot, 'mergedToUnlock' | 'lockedAt' | 'available' | 'noticeTo'> | undefined,
): ContributeAutopilot => ({
  ...autopilot,
  ...(typeof extra?.mergedToUnlock === 'number' ? { mergedToUnlock: extra.mergedToUnlock } : {}),
  ...(extra && extra.lockedAt !== undefined ? { lockedAt: extra.lockedAt } : {}),
  ...(typeof extra?.available === 'boolean' ? { available: extra.available } : {}),
  ...(extra && (typeof extra.noticeTo === 'string' || extra.noticeTo === null) ? { noticeTo: extra.noticeTo } : {}),
});

/**
 * Everything the Contribute pages show for the signed-in user; null when Contribute is hidden from them (signed out,
 * or not on the preview), which the pages answer with a 404. A failed read throws `ContributeUnavailableError`. The
 * grant, the pause and the onboarding are read on their own, so an API that does not answer them yet leaves them
 * `undefined` and the rest of the page working. Read once per request: the tabs and the page share it.
 */
export const loadContribute = cache(async (): Promise<ContributeView | null> => {
  const githubLogin = await viewerLogin();
  if (!githubLogin) return null;
  // The poll's baseline before anything the page shows: a change landing meanwhile is named by the first poll.
  await loadContributeVersion();

  const options = { source: 'ssr' as const, githubLogin };
  const [overview, grant, autopilot, autopilotNotice, ownAgent, onboarding, limits, connections, signIn, sides, signs] =
    await Promise.allSettled([
      graphqlDirect(ContributeOverviewDocument, undefined, options),
      graphqlDirect(ContributeGrantDocument, undefined, options),
      graphqlDirect(ContributeAutopilotDocument, undefined, options),
      graphqlDirect(ContributeAutopilotNoticeDocument, undefined, options),
      graphqlDirect(ContributeOwnAgentDocument, undefined, options),
      graphqlDirect(ContributeOnboardingDocument, undefined, options),
      graphqlDirect(ContributeLimitsDocument, undefined, options),
      graphqlDirect(ContributeMcpConnectionsDocument, undefined, options),
      contributeMcpSignIn(Date.now()),
      graphqlDirect(ContributeSidesDocument, undefined, options),
      graphqlDirect(ContributeSignsDocument, undefined, options),
    ]);

  if (overview.status === 'rejected') {
    console.warn(`Contribute overview read failed: ${readFaultOf(overview.reason)}`);
    throw new ContributeUnavailableError();
  }
  const { contribute } = overview.value;
  if (!contribute?.previewAllowed) return null;

  const onboardingFields = settled(onboarding)?.contribute;
  const limitsField = limitsOf(settled(limits)?.contribute?.contributor?.limits);
  const { contributor } = contribute;
  // The block's message stands in for the access level's own words: read only for an account a rule blocked.
  const fairUseBlock = limitsField?.reason === 'FAIR_USE' ? ((await loadFairUseNotices())?.block ?? null) : undefined;
  const withAutopilot = contributor?.autopilot
    ? {
        ...contributor,
        autopilot: autopilotOf(contributor.autopilot, {
          ...settled(autopilot)?.contribute?.contributor?.autopilot,
          ...settled(autopilotNotice)?.contribute?.contributor?.autopilot,
        }),
      }
    : contributor;
  return {
    contributor: withAutopilot
      ? {
          ...withAutopilot,
          ...onboardedOf(onboardingFields?.contributor),
          ...signsOf(settled(signs)?.contribute?.contributor),
          ...(limitsField ? { limits: limitsField } : {}),
        }
      : withAutopilot,
    grant: settled(grant)?.contribute?.grant ?? undefined,
    ...sidesOf(settled(sides)?.contribute?.sides),
    grantAvailable: await isGrantAvailable(),
    ownAgent: ownAgentOf(
      settled(ownAgent)?.contribute,
      settled(connections)?.contribute?.mcpTokens,
      settled(signIn) === true,
    ),
    ...(fairUseBlock !== undefined ? { fairUseBlock } : {}),
  };
});

/** The sides as the API answered them; left out when it does not answer them (yet). */
function sidesOf(sides: ContributeSides | null | undefined): { sides?: ContributeSides } {
  return typeof sides?.contribute === 'boolean' && typeof sides.learn === 'boolean' ? { sides } : {};
}

/** The limits as the API answered them; `undefined` when it does not answer them (yet) or answers them partly. */
function limitsOf(limits: ContributeLimits | null | undefined): ContributeLimits | undefined {
  if (!limits || typeof limits.level !== 'string') return undefined;
  const counts = [limits.attemptsAtATime, limits.openPrsAtATime, limits.claimsPerDay];
  return counts.every((count) => typeof count === 'number') ? limits : undefined;
}

/** The onboarding fields the API answered; those it did not are left out, so they read as "not available yet". */
function onboardedOf(
  fields: { onboardedAt: string | null; onboardedVia: ContributeOnboardedVia | null } | null | undefined,
): { onboardedAt?: string | null; onboardedVia?: ContributeOnboardedVia | null } {
  if (!fields) return {};
  return {
    ...(fields.onboardedAt !== undefined ? { onboardedAt: fields.onboardedAt } : {}),
    ...(fields.onboardedVia !== undefined ? { onboardedVia: fields.onboardedVia } : {}),
  };
}

/** The two signs the API answered; a failed read leaves them out, so they read as not known. */
function signsOf(
  fields: { contributeOnboardedAt?: string | null; learnOnboardedAt?: string | null } | null | undefined,
): { contributeOnboardedAt?: string | null; learnOnboardedAt?: string | null } {
  if (!fields) return {};
  return {
    ...(fields.contributeOnboardedAt !== undefined ? { contributeOnboardedAt: fields.contributeOnboardedAt } : {}),
    ...(fields.learnOnboardedAt !== undefined ? { learnOnboardedAt: fields.learnOnboardedAt } : {}),
  };
}

/**
 * What the API is working on for the signed-in user: new repos read, the stack worked out, and their agent runs.
 * Null when the API hides it or does not answer: no activity is shown then. Read once per request.
 */
export const loadContributeActivity = cache(async (): Promise<ContributeActivityFieldsFragment | null> => {
  const githubLogin = await viewerLogin();
  if (!githubLogin) return null;

  try {
    const { contributeActivity } = await graphqlDirect(ContributeActivityDocument, undefined, {
      source: 'ssr',
      githubLogin,
    });
    return contributeActivity ?? null;
  } catch {
    return null;
  }
});

/** The scheduler's counts: the pull requests open or on their way (`prBound`); `undefined` when not answered. */
export const loadScheduleCounts = cache(async (): Promise<ContributeScheduleCounts | undefined> => {
  const githubLogin = await viewerLogin();
  if (!githubLogin) return undefined;
  try {
    const { contribute } = await graphqlDirect(ContributeScheduleCountsDocument, undefined, {
      source: 'ssr',
      githubLogin,
    });
    const counts = contribute?.contributor?.scheduleCounts;
    return typeof counts?.prBound === 'number' && typeof counts.queued === 'number' ? counts : undefined;
  } catch {
    return undefined;
  }
});

/**
 * How many things wait on the signed-in user: the Pull requests tab's count. Null when the API hides it, does not
 * answer it yet, or fails: the tab shows no count then. Read once per request.
 */
export const loadNeedsYouCount = cache(async (): Promise<number | null> => {
  const githubLogin = await viewerLogin();
  if (!githubLogin) return null;
  try {
    const { contributeNeedsYou } = await graphqlDirect(ContributeNeedsYouCountDocument, undefined, {
      source: 'ssr',
      githubLogin,
    });
    return contributeNeedsYou?.count ?? null;
  } catch {
    return null;
  }
});

/**
 * The version of what the signed-in user sees, as this request reads it: the poll's baseline, so it names only what
 * moves after the page was read. Null when the API hides it or does not answer (the first poll sets the baseline).
 */
export const loadContributeVersion = cache(async (): Promise<string | null> => {
  const githubLogin = await viewerLogin();
  if (!githubLogin) return null;
  try {
    const { contributeChanges } = await graphqlDirect(
      ContributeChangesDocument,
      { since: null },
      { source: 'ssr', githubLogin },
    );
    return contributeChanges?.version ?? null;
  } catch {
    return null;
  }
});

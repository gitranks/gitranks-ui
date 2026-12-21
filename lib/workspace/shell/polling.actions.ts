'use server';

import { viewerLogin } from '@/lib/auth/viewer';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import type { ContributeChangesRead } from '@/lib/workspace/contribute.types';
import { type ContributeActionResult, contributeErrorOf } from '@/lib/workspace/errors';
import type { ContributeChangesFieldsFragment } from '@/lib/workspace/graphql/activity.generated';
import {
  ContributeActivityDocument,
  ContributeChangesDocument,
  ContributeNeedsYouCountDocument,
} from '@/lib/workspace/graphql/activity.generated';
import type { ContributeChangeArea } from '@/types/generated/graphql';

const VERSION = /^\d{1,15}\.\d{1,15}$/;
/**
 * How long the poll's read may take here, its API reads together: under the browser's limit
 * (`CHANGES_READ_LIMIT_MS`), so a slow API answers `FAILED` before the browser drops the read.
 */
const READ_LIMIT_MS = 15_000;

/** The areas whose change may change what needs the user: the count is read again with them. */
const NEEDS_YOU_AREAS: readonly ContributeChangeArea[] = ['ATTEMPTS', 'SETTINGS'];

/**
 * The workspace's one poll: what moved since `since` (a version a previous read answered; null for none). Read in the
 * same call: the work in progress when `ask.activity`, when a long read may run, or when it may have started or ended;
 * the count of what needs the user when `ask.needsYou`, or when an attempt or the settings moved. A failed read of
 * either leaves it out. Null when the API hides Contribute from the user.
 */
export async function readWorkspaceChanges(
  since: string | null,
  ask: { activity: boolean; needsYou: boolean },
): Promise<ContributeActionResult<ContributeChangesRead | null>> {
  // One deadline for the whole read, its three API reads included.
  const signal = AbortSignal.timeout(READ_LIMIT_MS);
  const githubLogin = await viewerLogin();
  if (!githubLogin) return { ok: false, error: 'SIGNED_OUT' };
  const variables = { since: typeof since === 'string' && VERSION.test(since) ? since : null };
  let changes: ContributeChangesFieldsFragment | null;
  try {
    ({ contributeChanges: changes = null } = await graphqlDirect(ContributeChangesDocument, variables, {
      source: 'client',
      githubLogin,
      signal,
    }));
  } catch (error) {
    return { ok: false, ...contributeErrorOf(error) };
  }
  if (!changes) return { ok: true, data: null };
  const withActivity =
    ask?.activity === true || changes.activity || changes.changed.some((area) => area === 'ACTIVITY' || area === 'SET');
  const withCount = ask?.needsYou === true || changes.changed.some((area) => NEEDS_YOU_AREAS.includes(area));
  const options = { source: 'client' as const, githubLogin, signal };
  const [activity, needsYou] = await Promise.all([
    withActivity
      ? graphqlDirect(ContributeActivityDocument, undefined, options).then(
          ({ contributeActivity }) => contributeActivity,
          () => undefined,
        )
      : undefined,
    withCount ? countOf(githubLogin, signal) : undefined,
  ]);
  return {
    ok: true,
    data: {
      changes,
      ...(activity === undefined ? {} : { activity }),
      ...(needsYou === undefined ? {} : { needsYou }),
    },
  };
}

/** The count of what needs the user; null when the API hides it or does not answer it yet, undefined when it failed. */
async function countOf(
  githubLogin: string,
  signal = AbortSignal.timeout(READ_LIMIT_MS),
): Promise<number | null | undefined> {
  try {
    const { contributeNeedsYou } = await graphqlDirect(ContributeNeedsYouCountDocument, undefined, {
      source: 'client',
      githubLogin,
      signal,
    });
    return contributeNeedsYou?.count ?? null;
  } catch {
    return undefined;
  }
}

/**
 * The count of what needs the user alone, for the Pull requests tab after a move to another page: null when the API
 * hides it or does not answer it yet.
 */
export async function readNeedsYouCount(): Promise<ContributeActionResult<number | null>> {
  const githubLogin = await viewerLogin();
  if (!githubLogin) return { ok: false, error: 'SIGNED_OUT' };
  const count = await countOf(githubLogin);
  return count === undefined ? { ok: false, error: 'FAILED' } : { ok: true, data: count };
}

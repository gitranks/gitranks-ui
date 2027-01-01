'use server';

import { markIssueLook, takeIssueLookMark } from './issue-look-mark';
import {
  type IssueLookFrom,
  type IssuePageFrom,
  issuePageHrefOf,
  issueSurfaceOf,
  maskIdOf,
  OUT_NOTE_MAX,
  SKIP_REASONS,
} from './masked-issue';
import { signIn } from '@/auth';
import { IDENTITY_PROVIDER } from '@/lib/auth/auth-providers';
import { run } from '@/lib/workspace/action-run';
import type { ContributeActionResult } from '@/lib/workspace/errors';
import {
  ExtendIssueLookDocument,
  type IssueLookedFieldsFragment,
  IssuePageDocument,
  type IssuePageFieldsFragment,
  LookAtIssueDocument,
  type MaskedIssueFieldsFragment,
  SaveIssueOutNoteDocument,
  SetIssueOutReasonDocument,
  SkipIssueOutDocument,
  SkipMaskedIssueDocument,
  StartMaskedIssueDocument,
  ViewIssueDocument,
} from '@/lib/workspace/graphql/issue-page.generated';
import { learnSetupHrefOf } from '@/lib/workspace/path-matchers';
import type { IssueStart } from '@/lib/workspace/start/start-refusals';
import type { IssueOutReason } from '@/types/generated/graphql';

/** What the page of one issue does, as the session's user, never one named in the arguments. */

const invalid = <T>(): ContributeActionResult<T> => ({ ok: false, error: 'INVALID' });

const fromOf = (value: unknown): IssuePageFrom => (value === 'learn' ? 'learn' : 'contribute');
/** A look's place: either list, or the owner's block on their profile. */
const lookFromOf = (value: unknown): IssueLookFrom => (value === 'profile' ? 'profile' : fromOf(value));

/** The page again: after a press elsewhere, and while it waits for the agent to start. */
export async function readIssuePage(id: string): Promise<ContributeActionResult<IssuePageFieldsFragment | null>> {
  const maskId = maskIdOf(id);
  if (!maskId) return invalid();
  return run(IssuePageDocument, { id: maskId }, (data) => data.issuePage ?? null);
}

/**
 * "See the full issue" on Learn's pages and lists (`from`: where it was pressed, which the API counts it under): holds
 * it for 15 minutes and shows it in full, or says why not. Counts toward the day. Contribute's pages use `viewIssue`.
 */
export async function lookAtIssue(
  id: string,
  from: IssueLookFrom,
): Promise<ContributeActionResult<IssueLookedFieldsFragment>> {
  const maskId = maskIdOf(id);
  if (!maskId) return invalid();
  return run(
    LookAtIssueDocument,
    { id: maskId, surface: issueSurfaceOf(lookFromOf(from)), channel: 'WEB' },
    (data) => data.lookAtIssue,
  );
}

/**
 * "See the full issue" on Contribute's pages and lists: shows it in full and holds it for nobody, or says why not. The
 * first view of an issue counts toward the day, a later one is free.
 */
export async function viewIssue(id: string): Promise<ContributeActionResult<IssueLookedFieldsFragment>> {
  const maskId = maskIdOf(id);
  if (!maskId) return invalid();
  return run(ViewIssueDocument, { id: maskId }, (data) => data.viewIssue);
}

/**
 * The press a visitor made before signing in, made on their return: only when this browser started that sign-in for
 * this issue, so a link carrying `?look=1` counts nothing by itself, and only while the details are still hidden
 * (`masked`). The mark is used up on every return. Null: no press to make.
 */
export async function lookOnReturn(
  id: string,
  from: IssuePageFrom,
  masked = true,
): Promise<ContributeActionResult<IssueLookedFieldsFragment> | null> {
  const maskId = maskIdOf(id);
  if (!maskId) return null;
  if (!(await takeIssueLookMark(maskId)) || masked !== true) return null;
  if (fromOf(from) === 'contribute') return viewIssue(maskId);
  return run(LookAtIssueDocument, { id: maskId, surface: 'LEARN', channel: 'SIGN_IN' }, (data) => data.lookAtIssue);
}

/**
 * A visitor's "See the full issue": the GitHub sign-in, back to the issue's page, where the press is made. From
 * Learn's Issues, the view's filters ride along (`view`), only those `issuePageHrefOf` keeps, and the way back passes
 * through Learn's onboarding first, as every sign-in on a Learn page does.
 */
export async function signInToSeeIssue(form: FormData): Promise<void> {
  const maskId = maskIdOf(form.get('id'));
  const from = fromOf(form.get('from'));
  const view = form.get('view');
  if (maskId) await markIssueLook(maskId);
  const issue = maskId ? issuePageHrefOf(maskId, from, true, typeof view === 'string' ? view : null) : null;
  await signIn(IDENTITY_PROVIDER, {
    redirectTo: issue ? (from === 'learn' ? learnSetupHrefOf(issue) : issue) : '/',
  });
}

/** Every reason a skip or a give-back takes. */
const OUT_REASONS: readonly IssueOutReason[] = [
  'TAKEN',
  'FIXED',
  'NOT_MY_PROJECT',
  'TOO_HARD',
  'UNCLEAR',
  'WRONG_MATCH',
  'NOT_INTERESTING',
];

/**
 * "Skip this issue", from a list's row or the issue's page, with a reason or none: the issue leaves the person's list
 * for good, and a hold of theirs on it ends. An issue never shown to them takes only `TOO_HARD` or `NOT_INTERESTING`
 * (the API refuses the rest). Answers the page.
 */
export async function skipIssueOut(
  id: string,
  reason: IssueOutReason | null,
): Promise<ContributeActionResult<IssuePageFieldsFragment>> {
  const maskId = maskIdOf(id);
  if (!maskId || (reason !== null && !OUT_REASONS.includes(reason))) return invalid();
  return run(SkipIssueOutDocument, { id: maskId, reason }, (data) => data.skipIssueOut);
}

/** One reason of a skip or a give-back, on or off, saved at once. */
export async function setIssueOutReason(
  id: string,
  reason: IssueOutReason,
  on: boolean,
): Promise<ContributeActionResult<IssuePageFieldsFragment>> {
  const maskId = maskIdOf(id);
  if (!maskId || !OUT_REASONS.includes(reason) || typeof on !== 'boolean') return invalid();
  return run(SetIssueOutReasonDocument, { id: maskId, reason, on }, (data) => data.setIssueOutReason);
}

/** The note of a skip or a give-back, up to 1,000 characters. */
export async function saveIssueOutNote(
  id: string,
  note: string,
): Promise<ContributeActionResult<IssuePageFieldsFragment>> {
  const maskId = maskIdOf(id);
  if (!maskId || typeof note !== 'string' || note.length > OUT_NOTE_MAX) return invalid();
  return run(SaveIssueOutNoteDocument, { id: maskId, note }, (data) => data.saveIssueOutNote);
}

/** From Learn: holds the issue 30 minutes from now, once: the prompt copied, or "I added it" pressed. */
export async function extendIssueLook(id: string): Promise<ContributeActionResult<IssuePageFieldsFragment>> {
  const maskId = maskIdOf(id);
  if (!maskId) return invalid();
  return run(ExtendIssueLookDocument, { id: maskId }, (data) => data.extendIssueLook);
}

/** "Start with the hosted agent", on the issue the person sees in full. The API waits up to 30 seconds for the start. */
export async function startHeldIssue(id: string): Promise<ContributeActionResult<IssueStart>> {
  const maskId = maskIdOf(id);
  if (!maskId) return invalid();
  return run(StartMaskedIssueDocument, { maskId }, (data) => data.startContributeIssue);
}

/** The reasons a masked row's Skip offers. */
const SKIPPED_REASONS: readonly IssueOutReason[] = SKIP_REASONS.map(({ reason }) => reason);

/** The most mask ids a skip names as still shown. */
const SHOWN_MAX = 50;

/**
 * Skip on a masked row, with its reason: the issue leaves the person's list for good. Answers the issue that takes its
 * place on that list (none of `shown`, the rows still on the screen), or null when the list has no more.
 */
export async function skipMaskedIssue(
  id: string,
  from: IssueLookFrom,
  reason: IssueOutReason | null,
  shown: string[] = [],
): Promise<ContributeActionResult<MaskedIssueFieldsFragment | null>> {
  const maskId = maskIdOf(id);
  if (!maskId || (reason !== null && !SKIPPED_REASONS.includes(reason)) || !Array.isArray(shown)) return invalid();
  const others = shown.flatMap((each) => maskIdOf(each) ?? []).slice(0, SHOWN_MAX);
  return run(
    SkipMaskedIssueDocument,
    { id: maskId, surface: issueSurfaceOf(lookFromOf(from)), reason, shown: others },
    (data) => data.skipMaskedIssue ?? null,
  );
}

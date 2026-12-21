import { timeOrInfinity } from '@/lib/text/time';
import type {
  ContributeContribution,
  ContributePrSignal,
  ContributeReplyWaiting,
} from '@/lib/workspace/contribute.types';
import type { ContributePrIssueFieldsFragment } from '@/lib/workspace/graphql/attempt.generated';

/** The words and small reads a contribution's moves share: its pull request's rows, its next step, its sessions. Pure. */

/** Text set in brackets inside a sentence: without its own closing full stop. */
export const bracketed = (text: string) => text.trim().replace(/[.!?…]+$/, '');

/**
 * A failed push's detail worth saying: none when it only restates that the push failed (the API's fallback when the
 * push left no note, `The push failed (patch_conflict)`): the row already says so.
 */
export const pushDetailOf = (detail: string | null | undefined): string | null => {
  const text = detail?.trim();
  return text && !/^the push failed\b/i.test(text) ? text : null;
};

/** Untrusted text cut to a line: `max` characters at most, with an ellipsis. */
export const clipped = (text: string, max = 160) => {
  const line = text.replace(/\s+/g, ' ').trim();
  return line.length > max ? `${line.slice(0, max - 1).trimEnd()}…` : line;
};

/** `42 min`, `3 h`, `2 d`: how long until `at`, for a pill. */
export function shortLeftOf(at: string | null | undefined, now: Date): string | null {
  const ms = timeOrInfinity(at) - now.getTime();
  if (!Number.isFinite(ms)) return null;
  const minutes = Math.max(1, Math.round(ms / 60_000));
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.round(minutes / 60);
  return hours < 48 ? `${hours} h` : `${Math.round(hours / 24)} d`;
}

/** A review bot's block as its signal tells it: `clawsweeper: Blocked before merge …`. */
export function botVerdictOf(signal: Pick<ContributePrSignal, 'detail'>): { by: string | null; verdict: string } {
  const detail = (signal.detail ?? '').trim();
  const at = detail.indexOf(': ');
  return at > 0 ? { by: detail.slice(0, at), verdict: detail.slice(at + 2) } : { by: null, verdict: detail };
}

/** How a run that pushed nothing ended: a stop, a failed push, else the agent's no-go (also when the API does not say). */
export function runOutcomeOf(signal: Pick<ContributePrSignal, 'outcome'>): 'no_go' | 'stopped' | 'push_failed' {
  const outcome = String(signal.outcome ?? '').toLowerCase();
  return outcome === 'stopped' || outcome === 'push_failed' ? outcome : 'no_go';
}

/**
 * Who asks a PR rule, to open its row: `fallback` with the repo's file that asks it, "The repo's rules (in its
 * .github/agents/pr-and-commit-rules.md)", from the issue's `source`. Rows say why the user sees them (owner, 2026-11-03).
 */
export const ruleSource = (issue: ContributePrIssueFieldsFragment | undefined, fallback: string): string => {
  const label = issue?.source?.label?.trim();
  return label ? `${fallback} (in its ${clipped(label, 80)})` : fallback;
};

/** The repo's agreement by its own name: a CLA, or a DCO signed like one. */
export const agreementOf = (cla: { agreement?: string | null } | null | undefined) =>
  cla?.agreement === 'DCO' ? 'DCO' : 'CLA';

/** The organization, as reply rows name it: the owner part of the repo's name. */
export const orgOf = (nameWithOwner: string | null | undefined) => nameWithOwner?.split('/')[0] || 'the organization';

/** The next run's number: one past the runs so far. */
export const nextRunOf = (pr: ContributeContribution) =>
  Math.max(pr.followUps?.used ?? 0, pr.followUps?.history?.length ?? 0) + 1;

/** Who the drafts answer: `@mo`, or "the maintainers" when several or none are named. Logins as GitHub writes them. */
export const draftsTo = (drafts: ContributeReplyWaiting[]) => {
  const authors = new Set(drafts.map(({ comment }) => comment?.author ?? null));
  const [author] = authors;
  return authors.size === 1 && author ? `@${author}` : 'the maintainers';
};

import type { ContributeAttemptDetail } from '@/lib/workspace/contribute.types';

/**
 * Why a change waits for the person: what kept autopilot from sending it, and the label by which the maintainers keep
 * the issue for people new to the project. Each `source` is the API's own: a label, a rule's file, the files' paths.
 */

const NOT_SENT = 'Autopilot didn’t send this one';

const REASONS: Record<string, (source: string | null) => string> = {
  no_email: () => `${NOT_SENT}: we have no email address to tell you first.`,
  notice_late: () => `${NOT_SENT}: we could not email you about it in time.`,
  autopilot_off: () => `${NOT_SENT}: it was turned off, locked or paused before it could.`,
  vetoed: () => 'You stopped autopilot from sending this one.',
  own_agent: () => `${NOT_SENT}: your own agent made it, and autopilot sends only what the hosted agent makes.`,
  override: () => 'You chose to work on this one, so autopilot leaves it to you.',
  beginner_issue: (source) =>
    `${NOT_SENT}: it leaves beginner issues to you${source ? `, and this one is labelled “${source}”` : ''}.`,
  issue_unread: () => `${NOT_SENT}: we could not read the issue to check its labels.`,
  repo_manual_only: (source) =>
    `${NOT_SENT}: this project wants a person to check each pull request or write its description${source ? ` (${source})` : ''}.`,
  flagged_files: (source) => `${NOT_SENT}: it changes files for you to look at first${source ? ` (${source})` : ''}.`,
};

/**
 * The line, or null when there is nothing to say: no reason was given or read, or one this page does not know.
 * `flaggedSaid`: the screen already says what the flagged files are, so that reason is left out.
 */
export function reviewReasonLineOf(
  first: Pick<ContributeAttemptDetail, 'reviewReason' | 'reviewReasonSource' | 'newcomersLabel'>,
  { flaggedSaid = false }: { flaggedSaid?: boolean } = {},
): string | null {
  const reason = first.reviewReason ?? '';
  const known = Object.hasOwn(REASONS, reason) && !(flaggedSaid && reason === 'flagged_files');
  const lines = [
    known ? REASONS[reason](first.reviewReasonSource?.trim() || null) : '',
    first.newcomersLabel
      ? `The maintainers keep issues labelled “${first.newcomersLabel}” for people new to the project.`
      : '',
  ].filter(Boolean);
  return lines.join(' ') || null;
}

import { type ContributeTitleRule, hasDraftMark, titleProblemOf, withoutDraftMarks } from './pr-conventions';
import type { PullRequestApproval } from './pull-request-page.types';
import type { ContributeAttemptDetail } from '@/lib/workspace/contribute.types';

/**
 * The words and rules of Approve, one screen for Learn and Contribute: what is needed before sending, the card's one
 * note and its button, and the one key that sends.
 */

/**
 * The title starts with the prefix the project asks for, letter for letter, as the API checks it: the title's draft marks
 * and the spaces before it off. True with no prefix.
 */
export function titleHasPrefix(title: string, prefix: string | null): boolean {
  if (!prefix?.trim()) return true;
  return withoutDraftMarks(title).startsWith(prefix.trim());
}

/** The title with the project's prefix in front: "fix: Cap the retry list"; one in another case is replaced. */
export function withPrefix(title: string, prefix: string): string {
  const trimmed = prefix.trim();
  if (titleHasPrefix(title, trimmed)) return title;
  const rest = withoutDraftMarks(title);
  const typed = rest.toLowerCase().startsWith(trimmed.toLowerCase());
  return `${trimmed} ${typed ? rest.slice(trimmed.length).trimStart() : rest}`;
}

/**
 * What the title breaks of the project's own rule, read as the API reads it: the draft marks off, then what follows the
 * prefix. Null when it follows the rule, when there is no title or prefix yet (each says so itself), and when the rule
 * was not read. `blocks`: the API refuses the send, for a rule that a check on the pull request enforces, or for a draft
 * mark behind the prefix.
 */
export function titleRuleBreakOf(
  title: string,
  prefix: string | null,
  rule: ContributeTitleRule | null | undefined,
): { text: string; blocks: boolean } | null {
  const sent = withoutDraftMarks(title);
  if (!sent || !titleHasPrefix(title, prefix)) return null;
  const rest = sent.slice(prefix?.trim().length ?? 0);
  if (hasDraftMark(rest)) return { text: 'Take the WIP or draft mark out of the title.', blocks: true };
  const problem = titleProblemOf(rest, rule);
  if (!problem || !rule) return null;
  return { text: rule.hard ? problem : `${problem} You can still send it.`, blocks: rule.hard };
}

/** Whether the commits name gitranks as a co-author; null while that is not known. */
export function coAuthorLineOf(first: Pick<ContributeAttemptDetail, 'prCoAuthored' | 'conventions'>): string | null {
  if (first.prCoAuthored === true) return 'Each commit also names gitranks as a co-author.';
  if (first.prCoAuthored !== false) return null;
  // Left out for the project's rule, or for a contributor agreement every co-author must sign: the reason is said only
  // when it can be the rule alone.
  return first.conventions && !first.conventions.cla
    ? 'The commits do not name gitranks as a co-author: this project does not allow such lines.'
    : 'The commits do not name gitranks as a co-author.';
}

/** What the person fills in on the screen: the title, and the sign-off tick. `titleBlocked`: the title breaks a rule. */
/**
 * A short version of what Approve starts from: the title and description the API proposes and the change. The page
 * draws Approve afresh when it moves (the agent sent a new version), so the person's draft never sits on an old one,
 * and keeps the draft while it stays.
 */
export function approveVersionOf(
  approval: Pick<PullRequestApproval, 'title' | 'description'>,
  patch: string | null | undefined,
): string {
  let hash = 5381;
  for (const text of [approval.title, approval.description, patch ?? '']) {
    for (let index = 0; index < text.length; index++) hash = ((hash * 33) ^ text.charCodeAt(index)) >>> 0;
    hash = ((hash * 33) ^ 0) >>> 0;
  }
  return hash.toString(36);
}

export type ApproveDraft = { title: string; signOff: boolean; titleBlocked?: boolean };

/** What is still needed before the button sends, in the card's words; empty when nothing is. */
export function neededOf(approval: Pick<PullRequestApproval, 'titlePrefix' | 'signOffNeeded'>, draft: ApproveDraft) {
  const needs: string[] = [];
  if (!withoutDraftMarks(draft.title)) needs.push('a title');
  else if (!titleHasPrefix(draft.title, approval.titlePrefix)) {
    needs.push(`a title that starts with “${approval.titlePrefix?.trim()}”`);
  } else if (draft.titleBlocked) needs.push('a title the project accepts');
  if (approval.signOffNeeded && !draft.signOff) needs.push('the sign-off');
  return needs;
}

/** "Needed before sending: a title that starts with “fix:”, and the sign-off." */
export const neededLineOf = (needs: string[]) =>
  needs.length > 1 ? `${needs.slice(0, -1).join(', ')}, and ${needs[needs.length - 1]}.` : `${needs[0] ?? ''}.`;

/** Where the card stands: one note and its button. `sending`: the press went through and waits for the answer. */
export type ApproveCardState = 'ready' | 'sending' | 'failed';

/** `walkthrough`: the lead is a link to the walkthrough, when the page gives its address. */
export type ApproveNote = {
  tone: 'plain' | 'warning' | 'error';
  lead: string | null;
  text: string;
  link?: 'walkthrough';
};

export const PUBLIC_PAGE_NOTE =
  'Nothing has reached GitHub yet. Once it is sent, it opens in your name, the project’s maintainers see it, and GitRanks shows on a public page how it was made.';

/**
 * The card's note and button, in order of what blocks the send: a send under way, the walkthrough not passed (Learn),
 * something needed, a send that failed, files to look at (`attention`: their status line, a warning when autopilot held
 * the change for them), GitHub's permission, then the plain note about the public page. The button keeps its words.
 */
export function approveCardOf(
  approval: Pick<PullRequestApproval, 'titlePrefix' | 'signOffNeeded' | 'githubAllowed' | 'walkthroughPassed'>,
  draft: ApproveDraft,
  state: ApproveCardState,
  attention: { text: string; held: boolean } | null = null,
): { note: ApproveNote; button: string; ready: boolean } {
  const needs = neededOf(approval, draft);
  if (state === 'sending') {
    return { note: { tone: 'plain', lead: null, text: PUBLIC_PAGE_NOTE }, button: 'Sending…', ready: false };
  }
  if (approval.walkthroughPassed === false) {
    return {
      note: {
        tone: 'warning',
        lead: 'Finish the walkthrough first:',
        text: 'the pull request is sent after it.',
        link: 'walkthrough',
      },
      button: 'Send the pull request',
      ready: false,
    };
  }
  if (needs.length) {
    return {
      note: { tone: 'warning', lead: 'Needed before sending:', text: neededLineOf(needs) },
      button: 'Send the pull request',
      ready: false,
    };
  }
  if (state === 'failed') {
    return {
      note: {
        tone: 'error',
        lead: null,
        text: 'GitHub could not be reached. Nothing was sent, and your text is kept.',
      },
      button: 'Send it again',
      ready: true,
    };
  }
  const button = approval.githubAllowed ? 'Send the pull request' : 'Allow on GitHub and send';
  if (attention) {
    return {
      note: { tone: attention.held ? 'warning' : 'plain', lead: null, text: attention.text },
      button,
      ready: true,
    };
  }
  if (!approval.githubAllowed) {
    return {
      note: {
        tone: 'plain',
        lead: null,
        text: 'GitHub asks you once for permission to open pull requests in your name. You come back here, and it is sent.',
      },
      button: 'Allow on GitHub and send',
      ready: true,
    };
  }
  return { note: { tone: 'plain', lead: null, text: PUBLIC_PAGE_NOTE }, button: 'Send the pull request', ready: true };
}

/**
 * The one key that sends, on Approve and for a round: Ctrl + Enter, or ⌘ + Enter on a Mac. Enter alone, or with Shift
 * or Alt, does nothing, and nor does the Enter that ends a word being composed (an input method's).
 */
export const isSendKey = (
  event: Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'metaKey' | 'shiftKey' | 'altKey'> &
    Partial<Pick<KeyboardEvent, 'isComposing' | 'keyCode'>>,
) =>
  event.key === 'Enter' &&
  (event.ctrlKey || event.metaKey) &&
  !event.shiftKey &&
  !event.altKey &&
  !event.isComposing &&
  event.keyCode !== 229;

/** The key's name beside Enter: ⌘ on a Mac, Ctrl elsewhere. */
export const sendKeyNameOf = (platform: string) => (/mac|iphone|ipad/i.test(platform) ? '⌘' : 'Ctrl');

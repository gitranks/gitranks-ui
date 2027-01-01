import type { ContributeConsentWords } from '@/types/generated/graphql';

/**
 * Whether the request asks for the page of an agent that opens the pull request itself. `BOTH` is the same page: what a
 * connection can do does not depend on the tool, so the name a tool gives itself never changes it. `TODAY`, GitRanks
 * Build's `BUILD`, and a request that does not say, keep the pages they have (`authorize-view.tsx`).
 */
export const opensPullRequestsItself = (request: { words?: ContributeConsentWords | null }): boolean =>
  request.words === 'DIRECT' || request.words === 'BOTH';

/** What GitRanks will do once allowed. */
export const GITRANKS_WILL = [
  'find open-source issues that fit you',
  'follow the pull requests your agent opens for them',
  'let your agent see and change your GitRanks settings',
] as const;

/** What it will not. */
export const GITRANKS_WILL_NOT = [
  'get any permission on GitHub from this sign-in: it does not let GitRanks push, open pull requests or comment',
  'ask for your code: for a pull request it gets file names, line counts, the title and the checks that ran',
] as const;

/**
 * What to do after Allow: the one place where the tool's own name counts, since some need one more step before they know
 * GitRanks. Codex reads a plugin in a new session, Claude Code after a reload.
 */
export function afterAllowOf(clientName: string | null | undefined): {
  /** Follows "Then" or "Now", and ends where the word to say comes. */
  go: string;
  reload: string | null;
} {
  const name = clientName?.trim() || 'your tool';
  if (/\bcodex\b/i.test(name)) return { go: 'start a new Codex session and say:', reload: null };
  const reload = /\bclaude code\b/i.test(name) ? '/reload-plugins' : null;
  return { go: `go back to ${name} and say:`, reload };
}

import type { MoveKind, RuleItem } from './contribution-moves.types';
import { pluralRawOrS } from '@/lib/text/words';
import type { ProofStage } from '@/lib/workspace/pull-request/proof';

/** The words of an open pull request's cards: their pills, and the titles of the next run, the rules and the proof. */

/** Needs you's pill words, for the PR-level cards' kind lines. */
export const PILLS: Partial<Record<MoveKind, string>> = {
  changes: 'Changes requested',
  comment: 'New comment',
  check: 'Check failing',
  other: 'Something changed',
  threads: 'Review comments',
  'run-recommended': 'Recommended',
  replies: 'Replies to approve',
  conversation: 'Conversation comment',
  'check-yours': 'Check only you can clear',
  agreement: 'Agreement to sign',
  title: 'Title rule',
  description: 'Description rule',
  changelog: 'Changelog rule',
  'fix-failed': 'A fix failed',
  bot: 'Bot blocks merge',
  'run-found': 'Only you can do this',
  dco: 'Sign-off missing',
  'repo-out': 'Repo out of Contribute',
  silent: 'No answer in 30 days',
  proof: 'Proof needed',
  'proof-review': 'Check the proof',
  'proof-failed': 'Posting failed',
};

/** `a`, `a and b`, `a, b and c`. */
const listed = (items: string[]) =>
  items.length > 1 ? `${items.slice(0, -1).join(', ')} and ${items.at(-1)}` : (items[0] ?? '');

/**
 * "Address 7 comments from maintainer-mo and coderabbitai": the next-run card's title over the comments it takes; more
 * than three authors, "Address 9 review comments".
 */
export function addressTitleOf(threads: { author?: string | null }[]): string {
  const authors = [...new Set(threads.map(({ author }) => author || 'a reviewer'))];
  const count = threads.length;
  if (authors.length > 3) return `Address ${count} review comments`;
  return `Address ${pluralRawOrS(count, 'comment')} from ${listed(authors)}`;
}

/** A rule item's title, as the rules card says it alone or among others. */
export function ruleItemTitleOf(item: RuleItem, agreement = 'CLA'): string {
  switch (item.kind) {
    case 'title':
      return 'Retitle the pull request';
    case 'description':
      return item.issue?.check ? 'Fix the description' : 'Fill in the description on GitHub';
    case 'changelog':
      return 'Fix the changelog line';
    case 'cla':
      return `Sign the ${agreement}`;
  }
}

/** The proof card's title, by its stage. */
export const PROOF_TITLES: Partial<Record<ProofStage, string>> = {
  'not-connected': 'Prove the fix on your machine',
  connected: 'Run the proof prompt in your agent',
  review: 'Check the proof, then post it',
  cannot: "Your agent couldn't capture the proof",
  'fix-broken': "Your agent found the fix doesn't work",
  unreadable: "The proof can't be shown",
  failed: 'Posting the proof failed',
};

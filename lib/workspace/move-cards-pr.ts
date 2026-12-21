import {
  agreementCard,
  type Card,
  checkYoursCard,
  conversationCard,
  dcoCard,
  foundCard,
  nextRunCard,
  type PrCard,
  type PrCardsInput,
  proofCard,
  readCardsOf,
  repoOutCard,
  rulesCard,
  silentCard,
  stoppedCard,
} from './move-cards-pr-kinds';

/**
 * The moves an open pull request's next step and proof hold (2026-11-13), on their cards, in Needs you's order
 * (`candidatesOf`): the next run, a comment in the conversation, the checks only the user can clear, an agreement, the
 * rules, the sign-off, what a bot or a run left the user, a stopped run, the repo out of Contribute, silence, the
 * proof. Pure: `contributionMovesOf` puts them among the others.
 */

/** The cards, each placed by its `slot`; of two in one slot, the first here leads. */
const CARDS: readonly Card[] = [
  nextRunCard,
  conversationCard,
  checkYoursCard,
  agreementCard,
  rulesCard,
  proofCard,
  foundCard,
  stoppedCard,
  dcoCard,
  repoOutCard,
  silentCard,
];

/** The open pull request's cards. `replySlot` marks where the reply moves go. */
export function prCardsOf(input: PrCardsInput): { cards: PrCard[]; replySlot: number } {
  const read = readCardsOf(input);
  if (!read) return { cards: [], replySlot: 0 };
  return { cards: CARDS.map((card) => card(read)).filter((card) => card !== null), replySlot: read.replySlot };
}

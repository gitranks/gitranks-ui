import type { IssueLookOutcome, IssuePageState } from '@/types/generated/graphql';

/** The page a refused press turns to, when the API answers the outcome without a page. */
export const OUTCOME_STATES: Partial<Record<IssueLookOutcome, IssuePageState>> = {
  TAKEN: 'TAKEN',
  LIMIT: 'LIMIT',
  NOT_AVAILABLE: 'NOT_AVAILABLE',
  LEFT_POOL: 'LEFT_POOL',
};

/** A hosted start's refusal that ends the page, as a look's would. */
export const START_REFUSAL_STATES: Partial<Record<string, IssuePageState>> = { TAKEN: 'TAKEN', CLOSED: 'LEFT_POOL' };

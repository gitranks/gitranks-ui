import type { EntityFacts } from '@/badge/v3/facts';

export type FactsState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'found'; facts: EntityFacts }
  | { status: 'missing' }
  | { status: 'error' };

export type Held = FactsState & { key?: string; entity?: string | null };

/**
 * The state after an answer: the answer, except that facts found for the same entity stay when a later ask misses or
 * fails, so a failed check never takes the visitor back to step 1.
 */
export function nextFactsState(previous: Held, next: Held): Held {
  if (
    previous.status === 'found' &&
    previous.entity === next.entity &&
    (next.status === 'missing' || next.status === 'error')
  ) {
    return { ...previous, key: next.key };
  }
  return next;
}

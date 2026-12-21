import { describe, expect, it } from 'vitest';

import { nextFactsState } from './facts-state';
import { repoBig, repoMid } from '@/badge/v3/fixtures';

describe('nextFactsState', () => {
  const found = {
    status: 'found' as const,
    facts: repoMid,
    key: 'repo:acme/fastqueue#0',
    entity: 'repo:acme/fastqueue',
  };

  it('keeps the facts found for an entity when a later ask for it misses or fails', () => {
    for (const status of ['missing', 'error'] as const) {
      expect(nextFactsState(found, { status, key: 'repo:acme/fastqueue#1', entity: 'repo:acme/fastqueue' })).toEqual({
        ...found,
        key: 'repo:acme/fastqueue#1',
      });
    }
  });

  it('takes a new answer for the entity, and any answer for another one', () => {
    const fresh = {
      status: 'found' as const,
      facts: repoBig,
      key: 'repo:acme/fastqueue#1',
      entity: 'repo:acme/fastqueue',
    };
    expect(nextFactsState(found, fresh)).toBe(fresh);
    const other = { status: 'missing' as const, key: 'repo:acme/other#1', entity: 'repo:acme/other' };
    expect(nextFactsState(found, other)).toBe(other);
    expect(nextFactsState({ status: 'loading' }, other)).toBe(other);
  });
});

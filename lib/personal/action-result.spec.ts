import { describe, expect, it } from 'vitest';

import { graphqlCodesOf } from './action-result';

const apiError = (...errors: unknown[]) => new Error(JSON.stringify(errors));

describe('graphqlCodesOf', () => {
  it('reads each error’s code, in order', () => {
    expect(
      graphqlCodesOf(apiError({ extensions: { code: 'CONFLICT' } }, { extensions: { code: 'NOT_FOUND' } })),
    ).toEqual(['CONFLICT', 'NOT_FOUND']);
  });

  it('is "" for an error with no code', () => {
    expect(graphqlCodesOf(apiError({ message: 'no' }, { extensions: {} }, null))).toEqual(['', '', '']);
  });

  it('is none for a message that is not a JSON array', () => {
    for (const error of [
      new Error('socket hang up'),
      new Error('{"a":1}'),
      new Error(''),
      null,
      undefined,
      'down',
      {},
    ]) {
      expect(graphqlCodesOf(error)).toEqual([]);
    }
  });

  it('is none for an empty array', () => {
    expect(graphqlCodesOf(apiError())).toEqual([]);
  });
});

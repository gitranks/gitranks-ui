import { describe, expect, it } from 'vitest';

import { failedRepliesOf, refusedRepliesLineOf, takenLineOf } from './press-warnings';
import type { ContributeReplyWaiting } from '@/lib/workspace/contribute.types';

const reply = (draftId: string, patch: Partial<ContributeReplyWaiting> = {}) =>
  ({
    draftId,
    prId: 'PR_1',
    attemptId: 'R_1',
    state: 'FAILED',
    asComment: false,
    lastError: { reason: 'org_restricted', note: '', at: '2026-11-24T12:00:00Z' },
    ...patch,
  }) as ContributeReplyWaiting;

const failedFor = (reason: string) => ({ lastError: { reason, note: '', at: '2026-11-24T12:00:00Z' } });

describe('"Try again" on an issue somebody else took', () => {
  const taken = (takenBy: string[], kind = 'OVERRIDE', release: string | null = 'taken') =>
    takenLineOf({ retry: { kind, takenBy }, goNoGo: { release } } as never);

  it('names who may be on it, or says somebody else', () => {
    expect(taken(['ada'])).toBe('@ada may be working on this issue.');
    expect(taken(['ada', 'bob', 'cy'])).toBe('@ada, @bob and @cy may be working on this issue.');
    expect(taken([])).toBe('Somebody else may be working on this issue.');
  });

  it('says nothing for another stop, or while the stop was not read', () => {
    expect(taken([], 'OVERRIDE', 'closed')).toBeNull();
    expect(taken([], 'OVERRIDE', null)).toBeNull();
    expect(taken([], 'BOOST')).toBeNull();
    expect(takenLineOf({ retry: null, goNoGo: { release: 'taken' } } as never)).toBeNull();
    expect(takenLineOf({})).toBeNull();
  });
});

describe('the replies that did not post', () => {
  it("are the pull request's own, of the newest run", () => {
    const waiting = [
      reply('D_0', { attemptId: 'R_0' }),
      reply('D_1'),
      reply('D_2', { state: 'POSTED' }),
      reply('D_3'),
      reply('D_4', { prId: 'PR_2', attemptId: 'R_9' }),
    ];
    expect(failedRepliesOf(waiting, 'PR_1').map((each) => each.draftId)).toEqual(['D_1', 'D_3']);
    expect(failedRepliesOf(undefined, 'PR_1')).toEqual([]);
  });
});

describe('"Try again" on replies the organization refuses', () => {
  const threadRepliesBlocked = { org: 'acme', since: '', lastRefusedAt: '' };
  const why = 'acme does not let GitRanks reply in review threads.';

  it('says that trying again will be refused, or for how many of them', () => {
    expect(refusedRepliesLineOf([reply('D_1'), reply('D_2')], { threadRepliesBlocked })).toBe(
      `${why} Trying again will be refused for the same reason.`,
    );
    expect(refusedRepliesLineOf([reply('D_1'), reply('D_2', failedFor('no_answer'))], { threadRepliesBlocked })).toBe(
      `${why} Trying again will be refused for 1 of these 2 replies.`,
    );
  });

  it('counts a comment sent in place of its thread only when the organization is why', () => {
    const comment = reply('D_1', { asComment: true });
    const drafts = (commentReason: string | null) => [{ draftId: 'D_1', commentReason }] as never;
    expect(refusedRepliesLineOf([comment], { threadRepliesBlocked })).toBeNull();
    expect(refusedRepliesLineOf([comment], { threadRepliesBlocked, replyDrafts: drafts(null) })).toBeNull();
    expect(refusedRepliesLineOf([comment], { threadRepliesBlocked, replyDrafts: drafts('org_restricted') })).toContain(
      'refused for the same reason',
    );
  });

  it('says nothing for another failure, once the organization takes them again, or while that is not known', () => {
    expect(refusedRepliesLineOf([reply('D_1', failedFor('no_answer'))], { threadRepliesBlocked })).toBeNull();
    expect(refusedRepliesLineOf([reply('D_1')], { threadRepliesBlocked: null })).toBeNull();
    expect(refusedRepliesLineOf([reply('D_1')], {})).toBeNull();
    expect(refusedRepliesLineOf([], { threadRepliesBlocked })).toBeNull();
  });
});

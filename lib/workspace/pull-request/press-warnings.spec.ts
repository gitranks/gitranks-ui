import { describe, expect, it } from 'vitest';

import { failedRepliesOf, refusedRepliesWarningOf, takenWarningOf } from './press-warnings';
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
    takenWarningOf({ retry: { kind, takenBy }, goNoGo: { release } } as never)?.text ?? null;

  it('names who may be on it, or says somebody else', () => {
    expect(taken(['ada'])).toBe('@ada may be working on this issue.');
    expect(taken(['ada', 'bob', 'cy'])).toBe('@ada, @bob and @cy may be working on this issue.');
    expect(taken([])).toBe('Somebody else may be working on this issue.');
  });

  it('says nothing for another stop, or while the stop was not read', () => {
    expect(taken([], 'OVERRIDE', 'closed')).toBeNull();
    expect(taken([], 'OVERRIDE', null)).toBeNull();
    expect(taken([], 'BOOST')).toBeNull();
    expect(takenWarningOf({ retry: null, goNoGo: { release: 'taken' } } as never)).toBeNull();
    expect(takenWarningOf({})).toBeNull();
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

describe('"Try again" on replies the organization refused', () => {
  const threadRepliesBlocked = { org: 'acme', since: '', lastRefusedAt: '' };
  const access = { url: 'https://github.com/settings/connections/applications/x', app: true };
  const warningOf = (
    failed: Parameters<typeof refusedRepliesWarningOf>[0],
    first: Parameters<typeof refusedRepliesWarningOf>[1],
  ) => refusedRepliesWarningOf(failed, first, access);
  const why = 'acme refused GitRanks’ replies in review threads.';

  it('says that they were refused, that trying again works once it is approved, and where to ask', () => {
    expect(warningOf([reply('D_1'), reply('D_2')], { threadRepliesBlocked })).toEqual({
      text: `${why} Trying again works only if it has approved GitRanks since.`,
      link: { label: 'Request access for the organization', url: access.url },
    });
  });

  it('says how many of them, when others failed for another reason', () => {
    const other = reply('D_3', failedFor('no_answer'));
    expect(warningOf([reply('D_1'), other], { threadRepliesBlocked })?.text).toBe(
      'acme refused 1 of these 2 replies in their review threads. Trying that one again works only if it has approved GitRanks since.',
    );
    expect(warningOf([reply('D_1'), reply('D_2'), other], { threadRepliesBlocked })?.text).toContain(
      'Trying those again',
    );
  });

  it('counts a comment sent in place of its thread only when the organization is why', () => {
    const comment = reply('D_1', { asComment: true });
    const drafts = (commentReason: string | null) => [{ draftId: 'D_1', commentReason }] as never;
    expect(warningOf([comment], { threadRepliesBlocked })).toBeNull();
    expect(warningOf([comment], { threadRepliesBlocked, replyDrafts: drafts(null) })).toBeNull();
    expect(warningOf([comment], { threadRepliesBlocked, replyDrafts: drafts('org_restricted') })?.text).toContain(why);
  });

  it('says nothing for another failure, once a reply went through there, or while that is not known', () => {
    expect(warningOf([reply('D_1', failedFor('no_answer'))], { threadRepliesBlocked })).toBeNull();
    expect(warningOf([reply('D_1')], { threadRepliesBlocked: null })).toBeNull();
    expect(warningOf([reply('D_1')], {})).toBeNull();
    expect(warningOf([], { threadRepliesBlocked })).toBeNull();
  });
});

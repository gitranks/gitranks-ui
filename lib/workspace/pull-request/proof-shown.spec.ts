import { describe, expect, it } from 'vitest';

import { canTakeBack, checkErrorOf, heldUntilOf, proofBoxWordsOf, proofShownOf } from './proof-shown';
import { boxOf } from './pull-request-box';
import { followUpAttempts } from '@/lib/workspace/__fixtures__/contribute-attempts';
import { NOW, views } from '@/lib/workspace/__fixtures__/contribute-views';
import { nextForProof, proofAsk, proofResult, proofSession } from '@/lib/workspace/__fixtures__/needs-you';
import { prOnlyYouPage } from '@/lib/workspace/__fixtures__/pull-request';
import type { ContributeAttemptDetail } from '@/lib/workspace/contribute.types';

const URL = 'https://github.com/openclaw/openclaw/pull/190186';
const shownOf = (first: ContributeAttemptDetail) => proofShownOf({ view: views.active, first, now: NOW });
const session = (patch: Parameters<typeof proofSession>[0]): ContributeAttemptDetail => ({
  ...nextForProof.working,
  proof: { ask: proofAsk(), session: proofSession(patch) },
});
/** The box about the bot's ask, for a first attempt. */
const box = (first: ContributeAttemptDetail, url: string | null = URL) => {
  const page = prOnlyYouPage('bot_blocked');
  const words = proofBoxWordsOf(shownOf(first), url);
  return boxOf({ ...page, onlyYou: [{ ...page.onlyYou[0], url }] }, { now: NOW, proof: words });
};
const POSTED = nextForProof.posted.proof?.session ?? undefined;

describe('the box about a proof', () => {
  it('keeps "Prove it" while a card has the next step', () => {
    for (const key of ['notConnected', 'connected', 'review', 'cannot', 'fixBroken', 'failed'] as const) {
      expect(shownOf(nextForProof[key])?.kind, key).toBe('card');
      expect(box(nextForProof[key]).actions.map(({ label }) => label)).toEqual(['Prove it']);
    }
  });

  it.each(['RUNNING', 'UPLOADING', 'CHECKING'] as const)('says the agent is at it while %s', (state) => {
    const words = box(session({ state }));
    expect(words.title).toBe('Your agent is capturing the proof');
    expect(words.actions).toEqual([]);
    expect(words.note).toBe('Nothing is needed from you now.');
  });

  it('says it is being posted, the proof or the reply', () => {
    expect(box(session({ state: 'POSTING', result: proofResult() })).title).toBe('GitRanks is posting the proof');
    expect(box(session({ state: 'POSTING', result: proofResult({ outcome: 'CANNOT_PROVE' }) })).title).toBe(
      'GitRanks is posting your reply',
    );
  });

  it('says it is posted, and asks the person only when the bot has no command to read it again', () => {
    const posted = box(nextForProof.posted);
    expect(posted.title).toBe('The proof is posted');
    expect(posted.text).toContain('clawsweeper reads it again');
    expect(posted.actions).toEqual([]);
    const post = { step: 'BODY' as const, commitSha: null, bodyAt: null, commentUrl: null, error: null };
    const silent = box(session({ ...POSTED, post }));
    expect(silent.note).toBeUndefined();
    expect(silent.actions).toEqual([{ id: 'onlyYou', label: 'Ask it on GitHub', url: URL }]);
    // The comment went out, but its address is not known.
    expect(box(session({ ...POSTED, post: { ...post, step: 'COMMENT' } })).actions).toEqual([]);
    expect(box(session({ ...POSTED, result: proofResult({ outcome: 'CANNOT_PROVE' }) })).title).toBe(
      'Your reply is posted',
    );
  });

  it("keeps the bot's new word when it blocks again after the proof was posted, with GitHub's page", () => {
    const again: ContributeAttemptDetail = {
      ...nextForProof.posted,
      needsYou: {
        since: '2026-10-28T11:58:00.000Z',
        signals: [{ kind: 'BOT_BLOCKED', at: '2026-10-28T11:58:00.000Z', detail: 'clawsweeper: Rename the flag' }],
      },
    };
    expect(shownOf(again)).toMatchObject({ kind: 'status', status: { stage: 'posted', answers: false } });
    const words = box(again);
    expect(words.title).toBe('A bot asks for proof that the fix works');
    expect(words.actions).toEqual([{ id: 'onlyYou', label: 'See it on GitHub', url: URL }]);
  });

  it('leads to GitHub, never to an empty place, when nothing is drawn under it', () => {
    const none = { ...nextForProof.working, proof: null };
    const underWay = { ...nextForProof.connected, followUps: followUpAttempts.underWay.followUps };
    for (const first of [none, underWay, { ...nextForProof.working, followUps: undefined }]) {
      expect(shownOf(first)).toBeNull();
      expect(box(first).actions).toEqual([{ id: 'onlyYou', label: 'See it on GitHub', url: URL }]);
      expect(box(first, null).actions).toEqual([]);
    }
  });

  it('has no long dash in what it says', () => {
    for (const first of Object.values(nextForProof)) expect(JSON.stringify(box(first))).not.toContain('—');
  });
});

describe('a proof the agent holds', () => {
  it('can be taken back only while the agent holds it', () => {
    expect((['RUNNING', 'UPLOADING'] as const).every((state) => canTakeBack({ state }))).toBe(true);
    expect((['CHECKING', 'REVIEW', 'POSTING', 'POSTED'] as const).some((state) => canTakeBack({ state }))).toBe(false);
  });

  it('says until when, never a time that has passed', () => {
    expect(heldUntilOf({ leaseUntil: '2026-10-28T13:54:00.000Z' }, NOW)).toBe('13:54 UTC');
    expect(heldUntilOf({ leaseUntil: '2026-10-28T11:54:00.000Z' }, NOW)).toBeNull();
    expect(heldUntilOf({ leaseUntil: null }, NOW)).toBeNull();
  });

  it('says a refusal in words', () => {
    expect(checkErrorOf('slot 2: too_large')).toBe('screenshot 2: too large');
    expect(checkErrorOf('timeout')).toBe('timeout');
  });
});

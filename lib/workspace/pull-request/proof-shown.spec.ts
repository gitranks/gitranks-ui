import { describe, expect, it } from 'vitest';

import { canTakeBack, checkErrorLineOf, heldUntilOf, proofBoxWordsOf, proofShownOf } from './proof-shown';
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
const box = (first: ContributeAttemptDetail, url: string | null = URL, shown = shownOf(first)) => {
  const page = prOnlyYouPage('bot_blocked');
  const words = proofBoxWordsOf(shown, url, !!first.proof?.ask);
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

  it('never says that nothing is needed after a check that failed: the agent may have stopped', () => {
    for (const checkError of ['slot 2: too_large', 'timeout']) {
      const words = box(session({ checkError }));
      expect(words.title).toBe('Your agent has to send the screenshots again');
      expect(words.note).toBe('If your agent has stopped, the card below says what to do.');
    }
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
    // Its new word may be about something else than the proof.
    expect(words.title).toBe('A bot blocks the merge');
    expect(words.actions).toEqual([{ id: 'onlyYou', label: 'See it on GitHub', url: URL }]);
  });

  it('says that the bot asks for proof only while an ask is known', () => {
    const underWay = { ...nextForProof.connected, followUps: followUpAttempts.underWay.followUps };
    expect(box(underWay).title).toBe('A bot asks for proof that the fix works');
    expect(box({ ...nextForProof.working, proof: null }).title).toBe('A bot blocks the merge');
    expect(box({ ...nextForProof.working, proof: { ask: null, session: null } }).title).toBe('A bot blocks the merge');
  });

  describe('a card held back', () => {
    const { followUps } = followUpAttempts.underWay;

    it('says what became of the proof while a run is under way, with nothing to press', () => {
      for (const [key, title, text] of [
        ['review', 'Your agent captured the proof', 'You can check it here when the run is done.'],
        ['cannot', 'Your agent is done with the proof', 'You can check it here when the run is done.'],
        ['fixBroken', 'Your agent is done with the proof', 'You can check it here when the run is done.'],
        ['failed', 'Posting the proof stopped', 'You can try again here when the run is done.'],
      ] as const) {
        const first = { ...nextForProof[key], followUps };
        expect(shownOf(first)?.kind, key).toBe('held');
        expect(box(first), key).toMatchObject({ title, text, actions: [], note: 'Nothing is needed from you now.' });
      }
    });

    it('waits for the read after a run', () => {
      const lastEndedAt = '2026-10-28T11:59:00.000Z';
      const read = { ...nextForProof.review.followUps, currentAttemptId: null, history: [], lastEndedAt } as never;
      const pullRequest = { ...nextForProof.review.pullRequest, syncedAt: '2026-10-28T11:00:00.000Z' } as never;
      expect(box({ ...nextForProof.review, pullRequest, followUps: read }).text).toBe(
        'You can check it here once GitRanks has read the pull request again.',
      );
    });

    it("leaves the pull request on GitHub as the one way on after a maintainer's stop", () => {
      const first = nextForProof.failed;
      const stopped = proofShownOf({ view: views.active, first, prNotes: { stopped: {} } as never, now: NOW });
      expect(stopped).toMatchObject({ kind: 'held', held: { why: 'stopped', stage: 'failed' } });
      const words = box(first, URL, stopped);
      expect(words.title).toBe('Posting the proof stopped');
      expect(words.text).toContain('A maintainer stopped GitRanks work on this pull request');
      expect(words.actions).toEqual([{ id: 'onlyYou', label: 'See it on GitHub', url: URL }]);
      expect(words.note).toBeUndefined();
    });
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
    const until = (leaseUntil: string | null, state: 'RUNNING' | 'UPLOADING' = 'RUNNING') =>
      heldUntilOf({ state, leaseUntil }, NOW);
    expect(until('2026-10-28T13:54:00.000Z')).toBe('13:54 UTC');
    expect(until('2026-10-28T11:54:00.000Z')).toBeNull();
    expect(until(null)).toBeNull();
    // While it sends its screenshots, the proof can be freed before that time.
    expect(until('2026-10-28T13:54:00.000Z', 'UPLOADING')).toBeNull();
  });

  it('says a refusal in words, and a check that did not finish as no refusal', () => {
    expect(checkErrorLineOf('slot 2: too_large')).toBe('The last screenshots were refused: screenshot 2: too large.');
    expect(checkErrorLineOf('timeout')).toBe('The check of the last screenshots did not finish.');
  });
});

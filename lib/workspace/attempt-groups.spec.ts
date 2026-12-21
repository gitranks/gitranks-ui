import { describe, expect, it } from 'vitest';

import { answerOf } from './__fixtures__/attempt-api';
import { attempts, detail, followUps, needsYou } from './__fixtures__/contribute-attempts';
import { nextForProof } from './__fixtures__/needs-you';
import { groupOf, withGroupsOf } from './attempt-groups';
import type { ContributeAttemptDetail } from './contribute.types';
import {
  ContributeAttemptRepliesDocument,
  ContributeAttemptRunsDocument,
  ContributeAttemptTermsDocument,
} from './graphql/attempt.generated';

const DOCUMENTS = [ContributeAttemptRepliesDocument, ContributeAttemptRunsDocument, ContributeAttemptTermsDocument];
const FIRST = detail({ needsYou: needsYou(), followUps: followUps(), replyDrafts: [] });

const read = (document: (typeof DOCUMENTS)[number], failing: string[] = [], attempt = FIRST) =>
  groupOf(
    answerOf(document, attempt, failing) as Parameters<typeof groupOf<{ attemptId: string }>>[0],
    attempt.attemptId,
  );
const fieldsOf = (document: (typeof DOCUMENTS)[number]) => Object.keys(read(document).attempt ?? {});

/** The attempt as the page gets it from the three reads, each with its failing fields; `null`: that read is lost. */
const merged = (attempt: ContributeAttemptDetail, failing: (string[] | null)[] = [[], [], []]) => {
  const [replies, runs, terms] = DOCUMENTS.map((document, index) =>
    failing[index] ? read(document, failing[index], attempt).attempt : undefined,
  );
  return withGroupsOf(attempt, replies, runs, terms);
};

describe('a group that answered in part', () => {
  it('leaves each field out that failed, never as a null, and is lost whole with one that may not be null', () => {
    const lost: string[] = [];
    for (const document of DOCUMENTS) {
      for (const field of fieldsOf(document)) {
        const { attempt, unread } = read(document, [field]);
        if (!attempt) {
          lost.push(field);
          continue;
        }
        expect(attempt, field).not.toHaveProperty(field);
        expect(unread).toEqual([field]);
        expect(Object.keys(attempt).length, field).toBeGreaterThan(0);
      }
    }
    expect(lost).toEqual([
      ...['replyDrafts', 'probeFirst', 'oneCommentFirst', 'copyBodies', 'replyBatches'],
      'autopilot',
      ...['runner', 'sendBacksLeft', 'dcoRequired', 'prFooter', 'prIssues', 'claimSteps', 'mode'],
    ]);
  });

  it('keeps a null the API answered', () => {
    expect(read(ContributeAttemptRunsDocument, [], detail()).attempt).toMatchObject({ needsYou: null, retry: null });
  });

  it('takes with it what the page reads as one, and nothing else', () => {
    const gone = (document: (typeof DOCUMENTS)[number], failing: string) => {
      const left = new Set(Object.keys(read(document, [failing]).attempt ?? {}));
      return fieldsOf(document).filter((field) => !left.has(field));
    };
    const runs = (failing: string) => gone(ContributeAttemptRunsDocument, failing);
    const FOLLOW_UPS = ['needsYou', 'followUps', 'followUpOf', 'autosubmitAt', 'autopilot'];
    expect(runs('needsYou')).toEqual(FOLLOW_UPS);
    expect(runs('needsYou.signals')).toEqual(FOLLOW_UPS);
    expect(runs('followUps.history')).toEqual(FOLLOW_UPS);
    expect(runs('checkStatus')).toEqual(['checkStatus', 'reviewFeedback', 'round']);
    expect(runs('goNoGo')).toEqual(['retry', 'goNoGo', 'brief']);
    expect(runs('brief')).toEqual(['goNoGo', 'brief']);
    expect(runs('checkLimit')).toEqual(['checkLimit']);
    const terms = (failing: string) => gone(ContributeAttemptTermsDocument, failing);
    expect(terms('learnGatePassed')).toEqual(['mode', 'learnActiveAt', 'learnGatePassed']);
    expect(terms('proof')).toEqual(['proof']);
  });

  it('is lost with no answer, another attempt’s, or an error that names no field of it', () => {
    const answered = { data: { contributeAttempt: { attemptId: 'A_1', brief: 'x' } }, errors: [] };
    expect(groupOf(answered, 'A_1').attempt).toEqual({ brief: 'x' });
    expect(groupOf(answered, 'A_2').attempt).toBeUndefined();
    expect(groupOf(undefined, 'A_1').attempt).toBeUndefined();
    expect(groupOf({ data: {}, errors: [] }, 'A_1').attempt).toBeUndefined();
    for (const path of [undefined, [], ['contributeAttempt'], ['other', 'brief']]) {
      expect(groupOf({ ...answered, errors: [{ message: 'x', path }] }, 'A_1').attempt).toBeUndefined();
    }
  });
});

describe('the review with its groups', () => {
  it('puts the clock only on the step the review names', () => {
    const review = attempts.submittingPush;
    const clock = { stepStartedAt: '2026-10-28T11:21:00.000Z', forkPending: false, retryAt: null, syncBranch: 'main' };
    const timed = (step: 'PUSH' | 'SYNC') =>
      withGroupsOf(review, undefined, undefined, {
        submit: { ...attempts.submittingPush.submit, ...clock, steps: [], step } as never,
      }).submit;
    expect(timed('PUSH')).toMatchObject({ step: 'PUSH', ...clock });
    expect(timed('SYNC')).toBe(review.submit);
  });

  it("puts the tests that could not run and the agent's title on the review's result, and never makes one", () => {
    const result = { ...attempts.review.result, prTitle: 'fix: the title' } as ContributeAttemptDetail['result'];
    const tests = result?.tests.map((test, index) => ({ ...test, notRun: index === 1 }));
    const read = merged(detail({ result: { ...result, tests } as never }));
    expect(read.result?.prTitle).toBe('fix: the title');
    expect(read.result?.tests.map(({ notRun }) => notRun)).toEqual([false, true]);

    const ran = { tests: [{ command: 'pnpm lint', notRun: true }] };
    const proposed = { prTitle: 'fix: the title' };
    expect(withGroupsOf(attempts.queued, undefined, { result: ran }, { result: proposed }).result).toBeNull();
    // Each half alone leaves the other as the review has it.
    expect(withGroupsOf(attempts.review, undefined, undefined, { result: proposed }).result).toEqual({
      ...attempts.review.result,
      ...proposed,
    });
    const half = withGroupsOf(attempts.review, undefined, { result: ran }, undefined).result;
    expect(half?.tests.map(({ notRun }) => notRun)).toEqual([null, true]);
    expect(half).not.toHaveProperty('prTitle');
  });

  it('leaves the proof out while it is not known whether a run is under way, or who made the change', () => {
    const { review } = nextForProof;
    expect(merged(review).proof?.session?.state).toBe('REVIEW');
    expect(merged(review, [null, [], []]).proof).toBeDefined();
    expect(merged(detail(), [[], [], []])).toMatchObject({ followUps: null, proof: null });
    const { proof: _proof, followUps: _followUps, ...bare } = review;
    for (const runs of [null, ['followUps'], ['needsYou']]) {
      const terms = read(ContributeAttemptTermsDocument, [], review).attempt;
      const known = runs ? read(ContributeAttemptRunsDocument, runs, review).attempt : undefined;
      expect(withGroupsOf(bare as never, undefined, known, terms)).not.toHaveProperty('proof');
    }
    for (const field of ['openedBy', 'learnGatePassed']) {
      const terms = read(ContributeAttemptTermsDocument, [field], review).attempt;
      const known = read(ContributeAttemptRunsDocument, [], review).attempt;
      expect(terms).toHaveProperty('proof');
      expect(withGroupsOf(bare as never, undefined, known, terms)).not.toHaveProperty('proof');
    }
  });
});

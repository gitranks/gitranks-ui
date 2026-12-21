import { describe, expect, it } from 'vitest';

import { groupOf } from './attempt-groups';
import { answerOf } from '@/lib/workspace/__fixtures__/attempt-api';
import { detail, followUps, needsYou } from '@/lib/workspace/__fixtures__/contribute-attempts';
import {
  ContributeAttemptRepliesDocument,
  ContributeAttemptRunsDocument,
  ContributeAttemptTermsDocument,
} from '@/lib/workspace/graphql/attempt.generated';

const DOCUMENTS = [ContributeAttemptRepliesDocument, ContributeAttemptRunsDocument, ContributeAttemptTermsDocument];
const FIRST = detail({ needsYou: needsYou(), followUps: followUps(), replyDrafts: [] });

const read = (document: (typeof DOCUMENTS)[number], failing: string[] = [], attempt = FIRST) =>
  groupOf(
    answerOf(document, attempt, failing) as Parameters<typeof groupOf<{ attemptId: string }>>[0],
    attempt.attemptId,
  );
const fieldsOf = (document: (typeof DOCUMENTS)[number]) => Object.keys(read(document).attempt ?? {});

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
    expect(lost).toEqual(['replyDrafts', 'autopilot', 'runner', 'sendBacksLeft', 'prIssues', 'mode']);
  });

  it('keeps a null the API answered', () => {
    expect(read(ContributeAttemptRunsDocument, [], detail()).attempt).toMatchObject({ needsYou: null, retry: null });
  });

  it('takes with it what the page reads as one, and nothing else', () => {
    const together: Record<string, string[]> = {};
    for (const document of DOCUMENTS) {
      const all = fieldsOf(document);
      for (const field of all) {
        const { attempt } = read(document, [field]);
        const gone = all.filter((other) => attempt && !(other in attempt));
        if (gone.length > 1) together[field] = gone;
      }
    }
    const each = (...fields: string[]) => Object.fromEntries(fields.map((field) => [field, fields]));
    const sorted = (record: Record<string, string[]>) =>
      Object.fromEntries(Object.entries(record).map(([field, fields]) => [field, [...fields].sort()]));
    const { autopilot: _group, ...ask } = each('needsYou', 'followUps', 'followUpOf', 'autosubmitAt', 'autopilot');
    const {
      runner: _runner,
      sendBacksLeft: _left,
      ...made
    } = each(...['runner', 'agent', 'leaseUntil', 'sendBacksLeft', 'openedBy']);
    const { prIssues: _issues, ...rules } = each('conventions', 'prIssues', 'prTitle', 'prFix');
    expect(sorted(together)).toEqual(
      sorted({
        ...ask,
        ...each('checkStatus', 'reviewFeedback', 'round'),
        retry: ['retry', 'goNoGo'],
        goNoGo: ['retry', 'goNoGo', 'brief'],
        brief: ['goNoGo', 'brief'],
        ...made,
        ...each('reviewReason', 'reviewAt'),
        ...each('reviewReasonSource', 'newcomersLabel'),
        ...rules,
      }),
    );
  });

  it('takes the whole field for a failure under it', () => {
    const { attempt, unread } = read(ContributeAttemptRunsDocument, ['needsYou.signals', 'followUps.history']);
    expect(unread).toEqual(['needsYou', 'followUps']);
    expect(attempt).not.toHaveProperty('followUps');
    expect(attempt).toHaveProperty('checkStatus');
  });

  it('is lost with no answer, another attempt’s, or an error that names no field of it', () => {
    const answered = { data: { contributeAttempt: { attemptId: 'A_1', brief: 'x' } }, errors: [] };
    expect(groupOf(answered, 'A_1').attempt).toEqual({ brief: 'x' });
    expect(groupOf(answered, 'A_2').attempt).toBeUndefined();
    expect(groupOf(undefined, 'A_1').attempt).toBeUndefined();
    expect(groupOf({ data: {}, errors: [] }, 'A_1').attempt).toBeUndefined();
    expect(groupOf({ data: null, errors: [] }, 'A_1').attempt).toBeUndefined();
    for (const path of [undefined, [], ['contributeAttempt'], ['other', 'brief']]) {
      expect(groupOf({ ...answered, errors: [{ message: 'x', path }] }, 'A_1').attempt).toBeUndefined();
    }
  });
});

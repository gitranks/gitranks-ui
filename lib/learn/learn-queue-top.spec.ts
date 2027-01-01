import { describe, expect, it } from 'vitest';

import { learnQueueTopOf, learnQueueTopRowOf } from './learn-queue-top';
import { fullIssue, maskedIssue, maskedIssues } from '@/lib/workspace/__fixtures__/masked-issue';

const named = fullIssue();
const full = { repo: named.repo, number: named.number, url: named.url, title: named.title };

describe("the top of a learner's own list", () => {
  it('keeps a row masked, with nothing that names its issue, when the learner did not name its project', () => {
    expect(learnQueueTopRowOf({ issue: maskedIssue(), full: null, learnOnly: false })).toEqual({
      kind: 'masked',
      masked: maskedIssue(),
    });
  });

  it("names a row of a project the learner named, with its repository's language", () => {
    expect(learnQueueTopRowOf({ issue: maskedIssue(), full, learnOnly: false })).toEqual({
      kind: 'named',
      ...full,
      language: 'TypeScript',
    });
  });

  it('takes the first three rows', () => {
    const rows = [...maskedIssues, maskedIssue({ id: 'zz9' })].map((issue) => ({
      issue,
      full: null,
      learnOnly: false,
    }));
    expect(rows.length).toBeGreaterThan(3);
    expect(learnQueueTopOf(rows).map((row) => (row.kind === 'masked' ? row.masked.id : null))).toEqual(
      rows.slice(0, 3).map((row) => row.issue.id),
    );
    expect(learnQueueTopOf([])).toEqual([]);
  });

  it('leaves out an issue its project keeps for learners alone: no fix of it can start', () => {
    const kept = { issue: maskedIssue({ id: 'k3pt' }), full: null, learnOnly: true };
    const open = { issue: maskedIssue({ id: 'op3n' }), full: null, learnOnly: false };
    expect(learnQueueTopOf([kept, open]).map((row) => (row.kind === 'masked' ? row.masked.id : null))).toEqual([
      'op3n',
    ]);
  });
});

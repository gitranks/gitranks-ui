import { describe, expect, it } from 'vitest';

import { issueScoreTextOf, issueWordOf, pointsTextOf } from './issue-class';
import { IssueClass } from '@/types/generated/graphql';

describe("an issue's word", () => {
  it.each([
    ['SECURITY', 'Security'],
    ['BUG', 'Bug'],
    ['IMPROVEMENT', 'Improvement'],
    ['DOCS', 'Docs'],
    ['TESTS', 'Tests'],
  ] as const)('is the class %s in place of the kind: "%s"', (issueClass, word) => {
    expect(issueWordOf(issueClass, 'Performance')).toBe(word);
    expect(issueWordOf(issueClass, null)).toBe(word);
  });

  it('is none for OTHER, not the kind either', () => {
    expect(issueWordOf('OTHER', 'Refactor')).toBeNull();
    expect(issueWordOf('OTHER', null)).toBeNull();
  });

  it('is the kind, as given, without a class', () => {
    expect(issueWordOf(null, 'Refactor')).toBe('Refactor');
    expect(issueWordOf(undefined, 'Refactor')).toBe('Refactor');
    expect(issueWordOf(null, null)).toBeNull();
  });

  it('is the kind for a class this site does not know', () => {
    for (const unknown of ['ACCESSIBILITY', 'bug', '', 'toString', '__proto__']) {
      expect(issueWordOf(unknown, 'Bug')).toBe('Bug');
      expect(issueWordOf(unknown, null)).toBeNull();
    }
  });

  it('is known for every class of the schema', () => {
    for (const issueClass of Object.values(IssueClass))
      expect(issueWordOf(issueClass, 'the kind')).not.toBe('the kind');
  });
});

describe("an issue's score", () => {
  it('stands beside the word, or alone with its name', () => {
    expect(issueScoreTextOf(62)).toBe('Score 62');
    expect(issueScoreTextOf(0)).toBe('Score 0');
  });

  it("signs a line's points, to two decimals at most", () => {
    expect(pointsTextOf(66.5)).toBe('+66.5');
    expect(pointsTextOf(-4.256)).toBe('−4.26');
    expect(pointsTextOf(0)).toBe('0');
    expect(pointsTextOf(-0.001)).toBe('0');
  });
});

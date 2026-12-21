import { describe, expect, it } from 'vitest';

import {
  FULL_SKIP_REASONS,
  HIDDEN_SKIP_REASONS,
  JUST_SKIP,
  ROW_PRESS_LINES,
  ROW_START_LABELS,
  rowPressOutcomeOf,
  rowStartsOf,
  SKIP_FAILED_LINE,
  SKIP_HEADING,
  SKIP_STARTING_LINE,
  SKIPPED_ROW_LINE,
  seeNoteOf,
} from './issue-row-menu';
import { BAN_TEXT } from './masked-issue';
import type { IssueLookedFieldsFragment } from '@/lib/workspace/graphql/issue-page.generated';

const looked = (outcome: IssueLookedFieldsFragment['outcome'], until: string | null = null) =>
  ({ ok: true, data: { outcome, page: until ? { until } : null } }) as never;

describe("a row's Starts", () => {
  it('offers one Start for each agent connected, and "Start" to the page with none', () => {
    expect(rowStartsOf({ hosted: true, own: true })).toEqual(['hosted', 'own']);
    expect(rowStartsOf({ hosted: false, own: true })).toEqual(['own']);
    expect(rowStartsOf({ hosted: false, own: false })).toEqual(['page']);
    expect(ROW_START_LABELS.page).toBe('Start');
  });

  it('says what seeing an issue in full uses of the day, and nothing once none is left or the day is not read', () => {
    expect(seeNoteOf({ left: 1_200 })).toBe('1 of 1,200 left today');
    expect(seeNoteOf({ left: 0 })).toBeNull();
    expect(seeNoteOf(null)).toBeNull();
  });
});

describe('the press before a start', () => {
  it('goes on once held, turns the row taken, says the limit or a closed access, and folds a gone issue', () => {
    expect(rowPressOutcomeOf(looked('OK', '2026-10-28T12:14:00.000Z'))).toEqual({
      kind: 'held',
      until: '2026-10-28T12:14:00.000Z',
    });
    expect(rowPressOutcomeOf(looked('TAKEN'))).toEqual({ kind: 'taken' });
    expect(rowPressOutcomeOf(looked('LIMIT'))).toEqual({ kind: 'line', line: ROW_PRESS_LINES.limit });
    expect(rowPressOutcomeOf(looked('SUSPENDED'))).toEqual({ kind: 'line', line: BAN_TEXT });
    expect(rowPressOutcomeOf(looked('LEFT_POOL'))).toEqual({ kind: 'gone', line: ROW_PRESS_LINES.gone });
    expect(rowPressOutcomeOf(looked('NOT_AVAILABLE'))).toEqual({ kind: 'gone', line: ROW_PRESS_LINES.gone });
  });

  it('says it did not start when the press did not go through', () => {
    expect(rowPressOutcomeOf(null)).toEqual({ kind: 'line', line: ROW_PRESS_LINES.failed });
    expect(rowPressOutcomeOf({ ok: false, error: 'FAILED' })).toEqual({ kind: 'line', line: ROW_PRESS_LINES.failed });
  });
});

describe("Skip's words", () => {
  it('offers six reasons for an issue shown by name and two for a masked one', () => {
    expect(FULL_SKIP_REASONS.map((each) => each.reason)).toEqual([
      'TAKEN',
      'FIXED',
      'NOT_MY_PROJECT',
      'TOO_HARD',
      'UNCLEAR',
      'WRONG_MATCH',
    ]);
    expect(HIDDEN_SKIP_REASONS.map((each) => each.reason)).toEqual(['TOO_HARD', 'NOT_INTERESTING']);
  });

  it('never use the long dash', () => {
    const all = [
      SKIP_HEADING,
      JUST_SKIP,
      SKIPPED_ROW_LINE,
      SKIP_FAILED_LINE,
      SKIP_STARTING_LINE,
      ...Object.values(ROW_START_LABELS),
      ...Object.values(ROW_PRESS_LINES),
      ...FULL_SKIP_REASONS.map((each) => each.text),
      ...HIDDEN_SKIP_REASONS.map((each) => each.text),
    ];
    for (const words of all) expect(words).not.toMatch(/—/);
  });
});

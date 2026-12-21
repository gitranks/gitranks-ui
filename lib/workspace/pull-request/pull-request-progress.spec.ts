import { describe, expect, it } from 'vitest';

import {
  elapsedLabel,
  progressAgoOf,
  progressCostOf,
  progressEventsOf,
  progressForOf,
  progressModelOf,
  progressStepOf,
  progressTimeNoteOf,
  progressTitleOf,
  pullRequestProgressOf,
  spendShareOf,
} from './pull-request-progress';
import { pullRequestPageOf } from './pull-request-read';
import { PR_NOW } from '@/lib/workspace/__fixtures__/pull-request';
import { prProgress, prProgressPages } from '@/lib/workspace/__fixtures__/pull-request-progress';

describe('pullRequestProgressOf', () => {
  it('reads a run as the API answers it', () => {
    expect(pullRequestProgressOf(prProgress.working)).toEqual(prProgress.working);
  });

  it('is null for none, an unknown step or no start', () => {
    expect(pullRequestProgressOf(null)).toBeNull();
    expect(pullRequestProgressOf({ ...prProgress.working, step: 'DREAMING' })).toBeNull();
    expect(pullRequestProgressOf({ ...prProgress.working, startedAt: 'soon' })).toBeNull();
  });

  it('leaves out what is of another shape, and keeps the run', () => {
    const read = pullRequestProgressOf({
      step: 'WORKING',
      startedAt: prProgress.working.startedAt,
      steps: ['QUEUED', 'WORKING', 'NAPPING'],
      spentUsd: -1,
      doing: { text: ' ', at: prProgress.working.startedAt },
      events: [{ kind: 'asked' }, { kind: 'decided', at: prProgress.working.startedAt }, 'x'],
    });
    expect(read).toMatchObject({ steps: ['WORKING'], spentUsd: null, limitUsd: null, doing: null, plan: null });
    expect(read?.events).toEqual([{ kind: 'decided', at: prProgress.working.startedAt }]);
  });

  it('the page carries it, and reads without one from an API that tells none', () => {
    const { progress: _progress, ...older } = prProgressPages.working;
    expect(pullRequestPageOf(prProgressPages.working)?.progress).toEqual(prProgress.working);
    expect(pullRequestPageOf(older)?.progress).toBeNull();
  });
});

describe('the words of a run', () => {
  it('names the step in its place among the steps', () => {
    expect(progressStepOf(prProgress.working)).toEqual({ at: 3, of: 4, line: 'Step 3 of 4 · writing the fix' });
    expect(progressStepOf(prProgress.queued)).toEqual({ at: 0, of: 4, line: 'Waiting to start' });
    expect(progressStepOf(prProgress.round, { round: true }).line).toBe('Step 2 of 3 · changing the code');
    expect(progressStepOf(prProgress.own).line).toBe('Step 2 of 3 · writing the fix');
  });

  it('titles the box by step while the issue is fixed', () => {
    expect(progressTitleOf(prProgress.deciding, 'The hosted agent')).toBe('The hosted agent is reading the issue');
    expect(progressTitleOf(prProgress.working, 'Your agent')).toBe('Your agent is writing the fix');
    expect(progressTitleOf(prProgress.checkingChange, 'Your agent')).toBe(
      'The fix is written. GitRanks is checking it',
    );
  });

  it('counts the time passed', () => {
    const from = '2026-10-28T11:00:00.000Z';
    expect(elapsedLabel(from, new Date('2026-10-28T11:00:42.000Z'))).toBe('42 s');
    expect(elapsedLabel(from, new Date('2026-10-28T11:24:03.000Z'))).toBe('24 min 03 s');
    expect(elapsedLabel(from, new Date('2026-10-28T12:05:59.000Z'))).toBe('1 h 05 min');
    expect(elapsedLabel(from, new Date('2026-10-28T10:59:00.000Z'))).toBe('0 s');
  });

  it('tells the cost against the limit, and how it splits', () => {
    expect(progressCostOf(prProgress.working)).toEqual({
      main: '$2.67 of your $3 limit for one run',
      detail: '$0.27 deciding, $2.40 since. The run stops at your limit.',
    });
    expect(progressCostOf(prProgress.deciding)).toEqual({
      main: '$0.20 of your $3 limit for one run',
      detail: 'Deciding may take up to $0.60. The run stops at your limit.',
    });
    expect(progressCostOf(prProgress.own)).toBeNull();
    expect(spendShareOf(prProgress.working)).toBeCloseTo(0.89);
    expect(spendShareOf({ spentUsd: 5, limitUsd: 3 })).toBe(1);
    expect(spendShareOf(prProgress.own)).toBeNull();
  });

  it('names the model, and by when the run decides, stops or lets the issue go', () => {
    expect(progressModelOf(prProgress.working)).toBe('Claude Opus 5.5, medium effort');
    expect(progressModelOf({ model: 'some-model', effort: null })).toBe('some-model');
    expect(progressModelOf(prProgress.own)).toBeNull();
    expect(progressTimeNoteOf(prProgress.deciding, PR_NOW)).toBe('decides within 12 minutes');
    expect(progressTimeNoteOf(prProgress.working, PR_NOW)).toBe('stops within 2 hours at the latest');
    expect(progressTimeNoteOf(prProgress.own, PR_NOW)).toBe('it holds the issue for 23 hours more');
    expect(progressTimeNoteOf(prProgress.queued, PR_NOW)).toBeNull();
  });

  it('lists what happened so far, without what it does not know', () => {
    const events = progressEventsOf(
      {
        ...prProgress.working,
        events: [...prProgress.working.events, { kind: 'new_thing', at: PR_NOW.toISOString() }],
      },
      PR_NOW,
    );
    expect(events.map((event) => `${event.text} · ${event.ago}`)).toEqual([
      'You started this issue · 24 minutes ago',
      'The issue was still free · 24 minutes ago',
      'The agent started reading · 24 minutes ago',
      'It decided it can fix the issue · 19 minutes ago',
    ]);
  });
});

describe('review fixes', () => {
  it('never tells a time as ahead of a clock that runs behind', () => {
    const behind = new Date(new Date(prProgress.working.startedAt).getTime() - 120_000);
    expect(progressAgoOf(prProgress.working.startedAt, behind)).not.toMatch(/^in /);
    expect(progressForOf(prProgress.working.startedAt, behind)).not.toMatch(/ago|^in /);
  });

  it('words the effort as the settings do', () => {
    expect(progressModelOf({ model: 'claude-opus-5-5', effort: 'xhigh' })).toMatch(/, extra high effort$/);
  });

  it('keeps each step once, and no deciding limit of nothing', () => {
    const twice = pullRequestProgressOf({ ...prProgress.deciding, steps: ['DECIDING', 'DECIDING', 'WORKING'] });
    expect(twice?.steps).toEqual(['DECIDING', 'WORKING']);
    expect(progressCostOf({ ...prProgress.deciding, decidingLimitUsd: 0 })?.detail).not.toMatch(/up to/);
  });
});

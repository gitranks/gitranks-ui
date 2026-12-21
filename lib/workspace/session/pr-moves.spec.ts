import { describe, expect, it } from 'vitest';

import { contributionOf } from './next-step';
import { candidatesOf } from './pr-moves';
import type { PrContext } from './pr-moves.types';
import { followUp, followUpRun, followUps } from '@/lib/workspace/__fixtures__/contribute-attempts';
import { replyWaiting } from '@/lib/workspace/__fixtures__/contribute-overview';
import { NOW } from '@/lib/workspace/__fixtures__/contribute-views';
import { nextForProof, openPr, signal } from '@/lib/workspace/__fixtures__/needs-you';
import type {
  ContributeAttemptDetail,
  ContributeContribution,
  ContributePrSignal,
} from '@/lib/workspace/contribute.types';
import type {
  ContributePrFixFieldsFragment,
  ContributePrIssueFieldsFragment,
} from '@/lib/workspace/graphql/attempt.generated';
import type { ContributePrSignalKind } from '@/types/generated/graphql';

/**
 * Every row an open pull request can hold, in full: kind, pill, sentence, button and time, for each reason and each
 * way it words itself. The snapshot is what a change to the rows must be read against.
 */

const needs = (...signals: ContributePrSignal[]) => ({ since: '2026-10-28T10:00:00.000Z', signals });
const rows = (patch: Partial<ContributeContribution>, context: Partial<PrContext> = {}) =>
  candidatesOf({ pr: openPr(patch), drafts: [], runs: [], now: NOW, ...context });
const rowsOf = (
  kind: ContributePrSignalKind,
  detail: string | null = null,
  patch: Partial<ContributeContribution> = {},
) => rows({ needsYou: needs(signal(kind, { detail })), ...patch });

const byHand = { openedBy: 'HAND' as const };
const noLink = { pullRequest: { ...openPr().pullRequest, url: 'javascript:alert(1)' } };
const saidNo = signal('REPO_OUT', { detail: 'closed_no_ai' });
const issue = (patch: Partial<ContributePrIssueFieldsFragment>): ContributePrIssueFieldsFragment => ({
  kind: 'TITLE',
  check: null,
  message: 'Use the repo’s form',
  suggestion: null,
  ...patch,
});
const source = { label: 'CONTRIBUTING.md', url: 'https://github.com/kelp-db/kelp/blob/main/CONTRIBUTING.md' };
const fix = (
  kind: ContributePrFixFieldsFragment['kind'],
  patch: Partial<ContributePrFixFieldsFragment> = {},
): ContributePrFixFieldsFragment => ({
  kind,
  state: 'FAILED',
  note: 'The branch moved',
  at: '2026-10-28T11:00:00.000Z',
  ...patch,
});

describe('the rows of an open pull request', () => {
  it('has none with nothing waiting', () => {
    expect(rows({})).toEqual([]);
  });

  it.each(['CHANGES_REQUESTED', 'COMMENT', 'CHECK_FAILED', 'SOMETHING_NEW'] as ContributePrSignalKind[])(
    'offers a run for %s, and GitHub where no run may start',
    (kind) => {
      expect({
        run: rowsOf(kind),
        byHand: rowsOf(kind, null, byHand),
        saidNo: rows({ needsYou: needs(signal(kind), saidNo) }),
        noLink: rowsOf(kind, null, { ...byHand, ...noLink }),
      }).toMatchSnapshot();
    },
  );

  it('names the failing checks', () => {
    expect([
      rowsOf('CHECK_FAILED', ' lint '),
      rowsOf('CHECK_FAILED', 'lint, test'),
      rowsOf('CHECK_FAILED', 'x'.repeat(100)),
    ]).toMatchSnapshot();
  });

  it('numbers the next run past the runs so far', () => {
    expect(rowsOf('COMMENT', null, { followUps: followUps({ used: 4 }) })[0].action?.label).toBe('Answer with run 5');
    expect(rowsOf('COMMENT', null, { followUps: undefined })[0].action?.label).toBe('Answer with run 1');
  });

  it('counts the replies to approve, and says who they answer', () => {
    const draft = (draftId: string, author: string | null) => {
      const reply = replyWaiting({ draftId });
      return { ...reply, comment: reply.comment && { ...reply.comment, author } };
    };
    const run = followUp({ attemptId: draft('a', null).attemptId, round: followUpRun({ round: 2 }) });
    expect({
      one: rows({}, { drafts: [draft('a', 'mo')] }),
      sameAuthor: rows({}, { drafts: [draft('a', 'mo'), draft('b', 'mo')], runs: [run] }),
      authors: rows({}, { drafts: [draft('a', 'mo'), draft('b', 'ana')] })[0].move,
      nobody: rows({}, { drafts: [draft('a', null)] })[0].move,
    }).toMatchSnapshot();
  });

  it('dates the replies by the first one drafted, and by the first one that failed to post', () => {
    const at = (hour: string) => `2026-10-28T${hour}:00:00.000Z`;
    const drafts = ['11', '09', '10'].map((hour) => replyWaiting({ draftId: hour, createdAt: at(hour) }));
    expect(rows({}, { drafts })[0].at).toBe(Date.parse(at('09')));
    const lastError = { reason: 'thread_gone', note: 'Refused.', at: at('11') };
    const failed = ['11', '09', '10'].map((hour) =>
      replyWaiting({ draftId: hour, state: 'FAILED', lastError, updatedAt: at(hour) }),
    );
    expect(rows({}, { drafts: failed })[0]).toMatchObject({ kind: 'reply-failed', at: Date.parse(at('09')) });
  });

  it('reads the first of two signals of a kind', () => {
    const two = needs(signal('CHECK_FAILED', { detail: 'lint' }), signal('CHECK_FAILED', { detail: 'test' }));
    expect(rows({ needsYou: two }).map(({ move }) => move)).toEqual([
      'lint fails on your pull request. Start run 2 to fix it.',
    ]);
  });

  it('tells replies that did not post', () => {
    const draft = replyWaiting({
      state: 'FAILED',
      lastError: { reason: 'thread_gone', note: 'Refused.', at: '2026-10-28T11:59:00.000Z' },
    });
    expect(rows({}, { drafts: [draft] })).toMatchSnapshot();
  });

  it('leaves a comment in the conversation and the checks only the user can clear to them', () => {
    expect({
      conversation: rowsOf('CONVERSATION'),
      checks: rowsOf('CHECK_YOURS', 'deploy-preview: ask a maintainer to approve it'),
      noWords: rowsOf('CHECK_YOURS', '  '),
      noLink: rowsOf('CHECK_YOURS', null, noLink),
    }).toMatchSnapshot();
  });

  it('asks for the agreement by a comment, or on its page', () => {
    const cla = { check: 'license/cla', signUrl: 'https://cla.example/kelp', agreement: 'CLA' as const };
    const signed = { ...cla, agreement: 'DCO' as const, signComment: ' I sign the DCO ' };
    expect({
      comment: rowsOf('CLA', null, { conventions: { cla: signed } }),
      commentNoLink: rowsOf('CLA', null, { conventions: { cla: signed }, ...noLink }),
      page: rowsOf('CLA', null, { conventions: { cla } }),
      pullRequest: rowsOf('CLA', 'cla-bot'),
      pageNoLink: rowsOf('CLA', null, { conventions: { cla }, ...noLink }),
      nowhere: rowsOf('CLA', null, noLink),
      unsafe: rowsOf('CLA', null, { conventions: { cla: { ...cla, signUrl: 'http://cla.example' } }, ...noLink }),
    }).toMatchSnapshot();
  });

  it('tells each rule the pull request breaks', () => {
    expect({
      titleSignal: rowsOf('TITLE'),
      titleIssue: rows({ prIssues: [issue({ check: 'semantic-pr' })] }),
      titleBoth: rowsOf('TITLE', null, { prIssues: [issue({ source })] }),
      templateCheck: rows({ prIssues: [issue({ kind: 'TEMPLATE', check: 'pr-template' })] }),
      templateYours: rows({ prIssues: [issue({ kind: 'TEMPLATE', source })] }),
      changelog: rows({ prIssues: [issue({ kind: 'CHANGELOG' })] }),
      changelogSource: rows({ prIssues: [issue({ kind: 'CHANGELOG', source })] }),
      claIssueAlone: rows({ prIssues: [issue({ kind: 'CLA' })] }),
    }).toMatchSnapshot();
  });

  it.each(Object.entries(nextForProof))('words the proof: %s', (_stage, first: ContributeAttemptDetail) => {
    const pr = contributionOf(first) as ContributeContribution;
    const of = (patch: Partial<ContributeContribution>) =>
      candidatesOf({ pr: { ...pr, ...patch }, drafts: [], runs: [], now: NOW });
    const later = signal('BOT_BLOCKED', { at: '2026-10-28T11:59:00.000Z', detail: 'clawsweeper: Rename the flag' });
    expect({
      blocked: of({}),
      handled: of({ needsYou: null }),
      later: of({ needsYou: needs(later) }),
      byHand: of(byHand),
    }).toMatchSnapshot();
  });

  it('quotes a bot that blocks the merge', () => {
    expect([
      rowsOf('BOT_BLOCKED'),
      rowsOf('BOT_BLOCKED', 'clawsweeper: Needs changes: rename the flag'),
    ]).toMatchSnapshot();
  });

  it.each(['NO_GO', 'STOPPED', 'PUSH_FAILED', null] as const)('tells a run that ended: %s', (outcome) => {
    const ended = (patch: Partial<ContributePrSignal>, pr: Partial<ContributeContribution> = {}) =>
      rows({ needsYou: needs(signal('RUN_ENDED', { outcome, ...patch })), ...pr });
    expect({
      said: ended({ round: 3, detail: 'It ran out of time' }),
      restated: ended({ round: 3, detail: 'The push failed (patch_conflict)' }),
      silent: ended({}),
      noRuns: ended({}, { followUps: followUps({ used: 0 }) }),
    }).toMatchSnapshot();
  });

  it('asks for the sign-off, by hand on a pull request opened by hand', () => {
    expect([rowsOf('DCO'), rowsOf('DCO', null, byHand)]).toMatchSnapshot();
  });

  it('gives GitRanks’ own words when the repo left or no one answers', () => {
    expect({
      ...Object.fromEntries(
        ['closed_no_ai', 'hostile_close', 'pr_misses', 'new_reason'].map((reason) => [
          reason,
          rowsOf('REPO_OUT', reason),
        ]),
      ),
      silent: rowsOf('SILENT', '2026-11-12'),
      silentNoDay: rowsOf('SILENT'),
    }).toMatchSnapshot();
  });

  it('puts a fix that failed in the place of what it fixed, while that still waits', () => {
    const issues = [issue({}), issue({ kind: 'TEMPLATE', check: 'pr-template' }), issue({ kind: 'CHANGELOG' })];
    const failed = (prFix: ContributePrFixFieldsFragment) => rowsOf('DCO', null, { prIssues: issues, prFix });
    expect({
      ...Object.fromEntries(
        (['SIGN_OFF', 'TITLE', 'BODY', 'CHANGELOG', 'LINK'] as const).map((kind) => [
          kind,
          failed(fix(kind)).map((row) => (row.kind === 'fix-failed' ? row : row.kind)),
        ]),
      ),
      noNote: failed(fix('TITLE', { note: ' ' })).find(({ kind }) => kind === 'fix-failed')?.move,
      sending: failed(fix('TITLE', { state: 'SENDING' })).map(({ kind }) => kind),
      gone: rows({ prFix: fix('TITLE') }),
    }).toMatchSnapshot();
  });

  it('keeps Needs you’s order whatever order the signals came in, and marks handled what each row covers', () => {
    const kinds = [
      'SILENT',
      'REPO_OUT',
      'DCO',
      'SOMETHING_NEW',
      'RUN_ENDED',
      'BOT_BLOCKED',
      'TITLE',
      'CLA',
      'CHECK_YOURS',
      'CONVERSATION',
      'CHECK_FAILED',
      'COMMENT',
      'CHANGES_REQUESTED',
    ] as ContributePrSignalKind[];
    const all = rows(
      {
        needsYou: needs(...kinds.map((kind) => signal(kind))),
        prIssues: [issue({ kind: 'CHANGELOG' }), issue({ kind: 'TEMPLATE' }), issue({})],
      },
      { drafts: [replyWaiting({ draftId: 'a' }), replyWaiting({ draftId: 'b', state: 'FAILED' })] },
    );
    expect(all.map(({ kind, secondary }) => ({ kind, secondary }))).toMatchSnapshot();
  });
});

import { describe, expect, it } from 'vitest';

import { prCardsOf } from './move-cards-pr';
import { feedbackThread, followUps } from '@/lib/workspace/__fixtures__/contribute-attempts';
import { mcpToken, NOW, views } from '@/lib/workspace/__fixtures__/contribute-views';
import {
  nextForAgreement,
  nextForCheckYours,
  nextForConversation,
  nextForDco,
  nextForProof,
  nextForRepoOut,
  nextForRun,
  nextForSilent,
  nextForYou,
  proofAsk,
  proofSession,
  signal,
} from '@/lib/workspace/__fixtures__/needs-you';
import type { ContributeAttemptDetail, ContributePrSignal } from '@/lib/workspace/contribute.types';
import type {
  ContributePrFixFieldsFragment,
  ContributePrIssueFieldsFragment,
} from '@/lib/workspace/graphql/attempt.generated';
import { ACTION_IDS, type ActionId } from '@/lib/workspace/pull-request/hard-stop';
import type { ContributePrSignalKind } from '@/types/generated/graphql';

/**
 * Every card an open pull request can hold, in full: kinds, slot, tone, words, actions and data, for each reason and
 * each way it words itself. The snapshot is what a change to the cards must be read against.
 */

type Input = Parameters<typeof prCardsOf>[0];
const cardsOf = (first: ContributeAttemptDetail, patch: Partial<Input> = {}) =>
  prCardsOf({
    first,
    view: views.active,
    now: NOW,
    mayStart: true,
    noRun: null,
    blocked: new Set<ActionId>(),
    signingOff: false,
    round: 2,
    ...patch,
  });
const heads = (first: ContributeAttemptDetail, patch: Partial<Input> = {}) =>
  cardsOf(first, patch).cards.map(({ slot, move: { data: _, ...head } }) => ({ slot, ...head }));

/** The pull request with nothing waiting on it, then with these signals. */
const quiet: ContributeAttemptDetail = { ...nextForDco, needsYou: null };
const waiting = (signals: ContributePrSignal[], patch: Partial<ContributeAttemptDetail> = {}) => ({
  ...quiet,
  needsYou: { since: '2026-10-28T10:00:00.000Z', signals },
  ...patch,
});
const threadsBy = (...authors: string[]): Partial<ContributeAttemptDetail> => ({
  reviewFeedback: {
    threads: authors.map((author, index) =>
      feedbackThread({ threadId: `T_${index}`, commentId: `C_${index}`, author, bot: false }),
    ),
    readAt: '2026-10-28T11:45:00.000Z',
  },
});
const issue = (kind: ContributePrIssueFieldsFragment['kind']): ContributePrIssueFieldsFragment => ({
  kind,
  check: 'the-check',
  message: 'Use the repo’s form',
  suggestion: null,
});
const fix = (
  kind: ContributePrFixFieldsFragment['kind'],
  state: ContributePrFixFieldsFragment['state'],
): ContributePrFixFieldsFragment => ({
  kind,
  state,
  note: 'The branch moved',
  at: '2026-10-28T11:00:00.000Z',
});
const github: Partial<Input> = { mayStart: false, noRun: 'hand' };
const ownAgent: Partial<Input> = { ownAgent: true };
const everythingBlocked: Partial<Input> = { blocked: new Set(ACTION_IDS) };

describe('the cards of an open pull request', () => {
  it('has none with nothing waiting, nor before there is a pull request', () => {
    expect(cardsOf(quiet)).toEqual({ cards: [], replySlot: -0.5 });
    expect(cardsOf({ ...nextForRun, pullRequest: null })).toEqual({ cards: [], replySlot: 0 });
  });

  it.each([
    ['review comments and changes', nextForRun],
    ['the agreement', nextForAgreement],
    ['the sign-off', nextForDco],
    ['silence', nextForSilent],
    ['the repo out', nextForRepoOut],
    ['a comment in the conversation', nextForConversation],
    ['checks only the user can clear', nextForCheckYours],
    ['what a bot and a run left', nextForYou],
  ] as [string, ContributeAttemptDetail][])('lays out %s in full', (_name, first) => {
    expect({
      ours: cardsOf(first),
      github: heads(first, github),
      ownAgent: heads(first, ownAgent),
      ownAgentOnGithub: heads(first, { ...github, ...ownAgent }),
      blocked: heads(first, everythingBlocked),
    }).toMatchSnapshot();
  });

  it.each(['CHANGES_REQUESTED', 'COMMENT', 'CHECK_FAILED', 'SOMETHING_NEW'] as ContributePrSignalKind[])(
    'titles the next run on %s',
    (kind) => {
      const title = (first: ContributeAttemptDetail, patch?: Partial<Input>) =>
        heads(first, patch).map(({ slot, title: said, kinds, tone }) => ({ slot, title: said, kinds, tone }));
      const alone = waiting([signal(kind)]);
      const named = waiting([signal(kind, { detail: 'lint, test' })]);
      const discussed = waiting([signal(kind)], threadsBy('ana', 'mo'));
      expect({
        alone: title(alone),
        named: title(named),
        discussed: title(discussed),
        github: title(named, github),
        stopped: cardsOf(alone, { mayStart: false }).cards.map(({ move }) => move.data),
        ownAgent: title(alone, ownAgent),
      }).toMatchSnapshot();
    },
  );

  it('gives review comments alone, and a recommended run alone, a card only while a run may start', () => {
    const recommended = { ...quiet, followUps: followUps({ recommended: true }) };
    const alone = { ...quiet, ...threadsBy('ana') };
    const yours = signal('CHECK_YOURS');
    expect({
      threads: heads(alone),
      threadsAfterCheck: heads(waiting([signal('CHECK_FAILED'), yours], threadsBy('ana'))),
      threadsBeforeYours: heads(waiting([yours], threadsBy('ana'))),
      recommended: heads(recommended),
      recommendedBeforeYours: heads(waiting([yours], { followUps: followUps({ recommended: true }) })),
      github: [heads(alone, github), heads(recommended, github)],
    }).toMatchSnapshot();
  });

  it('signs the agreement by a comment, or on its page', () => {
    const { signComment: _, ...cla } = nextForAgreement.conventions?.cla ?? {};
    const conventions = nextForAgreement.conventions && {
      ...nextForAgreement.conventions,
      cla: { check: null, ...cla },
    };
    expect({
      page: cardsOf({ ...nextForAgreement, conventions } as ContributeAttemptDetail),
      unread: cardsOf(waiting([signal('CLA')])),
    }).toMatchSnapshot();
  });

  it('lists the rules on one card, a fix that failed in its rule’s place', () => {
    const issues = [issue('TITLE'), issue('TEMPLATE'), issue('CHANGELOG'), issue('CLA')];
    const broken = { ...quiet, prIssues: issues };
    expect({
      ...Object.fromEntries(issues.map((one) => [one.kind, cardsOf({ ...quiet, prIssues: [one] })])),
      signalAlone: cardsOf(waiting([signal('TITLE')])),
      claBeforeTitle: heads(waiting([signal('CLA')], { prIssues: issues })),
      claBesideSignal: heads(waiting([signal('CLA'), signal('SILENT')], { prIssues: [issue('CLA')] })),
      all: cardsOf(broken),
      sending: cardsOf({ ...broken, prFix: fix('TITLE', 'SENDING') }).cards[0].move.data,
      done: cardsOf({ ...broken, prFix: fix('TITLE', 'DONE') }).cards[0].move.data,
      signingOff: cardsOf({ ...broken, prFix: fix('SIGN_OFF', 'SENDING') }).cards[0].move.data,
      ...Object.fromEntries(
        (['TITLE', 'BODY', 'CHANGELOG', 'LINK', 'SIGN_OFF'] as const).map((kind) => [
          `${kind} failed`,
          cardsOf({ ...broken, prFix: fix(kind, 'FAILED') }),
        ]),
      ),
      'BODY failed, the title broken': heads({ ...quiet, prIssues: [issue('TITLE')], prFix: fix('BODY', 'FAILED') }),
    }).toMatchSnapshot();
  });

  const session = proofSession({ state: 'REVIEW', result: null });
  const unreadable = { ...nextForProof.review, proof: { ask: proofAsk(), session } };
  it.each(Object.entries({ ...nextForProof, unreadable }) as [string, ContributeAttemptDetail][])(
    'holds the proof: %s',
    (stage, first) => {
      const lastUsedAt = stage === 'notConnected' ? null : '2026-10-28T11:05:00.000Z';
      const ownAgent = { paths: { hosted: true, mcp: true }, tokens: [mcpToken({ lastUsedAt })] };
      const connected = { ...views.active, ownAgent };
      const of = (patch: Partial<ContributeAttemptDetail>, input: Partial<Input> = {}) =>
        heads({ ...first, ...patch }, { view: connected, ...input });
      const later = signal('BOT_BLOCKED', { at: '2026-10-28T11:59:00.000Z', detail: 'clawsweeper: Rename the flag' });
      expect({
        full: cardsOf(first, { view: connected }),
        handled: of({ needsYou: null }),
        later: of({ needsYou: { since: later.at, signals: [later] } }),
        byHand: of({ openedBy: 'HAND' }),
        blocked: of({}, everythingBlocked),
        ownAgent: cardsOf(first, { view: connected, ownAgent: true }).cards.map(({ move }) => move.data),
      }).toMatchSnapshot();
    },
  );

  it('drops a proof’s card only for its own action', () => {
    const dropped = (action: ActionId) =>
      Object.entries(nextForProof)
        .filter(([, first]) =>
          cardsOf(first, { blocked: new Set([action]) }).cards.every(({ move }) => move.card !== 'proof'),
        )
        .map(([stage]) => stage);
    expect(Object.fromEntries(ACTION_IDS.map((action) => [action, dropped(action)]))).toMatchSnapshot();
  });

  it.each(['NO_GO', 'STOPPED', 'PUSH_FAILED', null] as const)('tells a run that ended: %s', (outcome) => {
    const ended = (round: number | null, input?: Partial<Input>) =>
      cardsOf(
        waiting([signal('RUN_ENDED', { outcome, round, detail: 'It ran out of time' })], {
          followUps: followUps({ used: 0 }),
        }),
        input,
      );
    expect({
      numbered: ended(3),
      unnumbered: ended(null),
      github: ended(3, github),
      stopped: ended(3, { mayStart: false }),
      ownAgent: ended(3, ownAgent),
    }).toMatchSnapshot();
  });

  it('signs off for the user, or shows how by hand', () => {
    const signOff = (state: ContributePrFixFieldsFragment['state']) => ({
      ...nextForDco,
      prFix: fix('SIGN_OFF', state),
    });
    expect({
      sent: cardsOf(signOff('DONE')),
      failed: cardsOf(signOff('FAILED')),
      byHand: cardsOf({ ...nextForDco, openedBy: 'HAND' }),
      blocked: cardsOf(signOff('FAILED'), { blocked: new Set<ActionId>(['sign_off']) }),
      onItsWay: cardsOf(signOff('SENDING'), { signingOff: true }),
    }).toMatchSnapshot();
  });

  it('gives every reason its place when all wait at once', () => {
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
    const all = waiting(
      kinds.map((kind) => signal(kind)),
      { prIssues: [issue('CHANGELOG'), issue('TEMPLATE'), issue('TITLE')] },
    );
    const { cards, replySlot } = cardsOf(all);
    expect({ replySlot, cards: cards.map(({ slot, move }) => [slot, move.card, ...move.kinds]) }).toMatchSnapshot();
  });

  it('reads out why the repo left', () => {
    const of = (reason: string) => cardsOf(waiting([signal('REPO_OUT', { detail: reason })]));
    expect([of('pr_misses'), of('closed_no_ai'), of('new_reason')]).toMatchSnapshot();
  });
});

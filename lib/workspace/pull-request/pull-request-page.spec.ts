import { describe, expect, it } from 'vitest';

import { boxOf, openingStepOf } from './pull-request-box';
import { changeCardOf, walkthroughCardOf } from './pull-request-cards';
import { checkChipsOf } from './pull-request-checks';
import { endingOf } from './pull-request-ending';
import { onlyYouWordsOf } from './pull-request-only-you';
import { stripOf } from './pull-request-page';
import type { PullRequestPage } from './pull-request-page.types';
import {
  askedSummaryOf,
  notNeededLineOf,
  reopensRounds,
  roundAskTitleOf,
  sendRoundLabelOf,
  sentRoundMarkOf,
} from './pull-request-rounds';
import { onDayOf } from './pull-request-words';
import {
  PR_NOW,
  prAsk,
  prAsks,
  prChecks,
  prContribute,
  prEnds,
  prOnlyYouPage,
  prPage,
  prReview,
  prRound,
  prRoundReady,
  prStages,
} from '@/lib/workspace/__fixtures__/pull-request';

const box = (page: PullRequestPage, opts: { agent?: string | null; stoppedAtLimit?: boolean } = {}) =>
  boxOf(page, { now: PR_NOW, ...opts });
const ids = (page: PullRequestPage) => box(page).actions.map((action) => action.id);

describe('the strip', () => {
  it('checks what is done, marks the current stage and turns its ring while work goes on', () => {
    expect(stripOf(prStages.fixing).map((step) => [step.label, step.state, step.working])).toEqual([
      ['Fix', 'current', true],
      ['Walkthrough', 'todo', false],
      ['Approve', 'todo', false],
      ['Review', 'todo', false],
      ['Merged', 'todo', false],
    ]);
    expect(stripOf(prStages.walkthrough).map((step) => step.state)).toEqual([
      'done',
      'current',
      'todo',
      'todo',
      'todo',
    ]);
  });

  it('checks every stage once merged, and greys the stage an ended pull request stopped at', () => {
    expect(stripOf(prStages.merged).every((step) => step.state === 'done')).toBe(true);
    expect(stripOf(prEnds.closed).map((step) => step.state)).toEqual(['done', 'done', 'done', 'stopped', 'todo']);
    expect(stripOf(prEnds.stoppedEarly)[0].state).toBe('stopped');
  });

  it("has Contribute's four stages", () => {
    expect(stripOf(prContribute.asked).map((step) => `${step.n} ${step.label}`)).toEqual([
      '1 Fix',
      '2 Approve',
      '3 Review',
      '4 Merged',
    ]);
  });
});

describe('days', () => {
  it('says today, or the day in UTC', () => {
    expect(onDayOf('2026-10-28T00:10:00.000Z', PR_NOW)).toBe('today');
    expect(onDayOf('2026-10-21T09:00:00.000Z', PR_NOW)).toBe('on 21 Oct');
    expect(onDayOf(null, PR_NOW)).toBe('');
    expect(onDayOf('not a date', PR_NOW)).toBe('');
  });
});

describe('what a round was asked', () => {
  it('counts a review, comments, each bot and the failing checks', () => {
    expect(askedSummaryOf(prAsks)).toBe('A review asking for changes, 1 comment, 5 from CodeRabbit, 1 failing check');
    expect(roundAskTitleOf(prRound())).toBe(
      'Round 2: a review, a comment, 5 from CodeRabbit and 1 failing check to answer',
    );
  });

  it('counts more than one of a kind, and things it has no words for', () => {
    const asked = [
      prAsk(),
      prAsk({ id: 'b' }),
      prAsk({ kind: 'comment', id: 'c' }),
      prAsk({ kind: 'comment', id: 'd' }),
      prAsk({ kind: 'something_new', id: 'e' }),
    ];
    expect(askedSummaryOf(asked)).toBe('2 reviews asking for changes, 2 comments, 1 other request');
    expect(roundAskTitleOf({ n: 3, asked })).toBe('Round 3: 2 reviews, 2 comments and 1 other request to answer');
    expect(roundAskTitleOf({ n: 3, asked: [] })).toBe('Round 3 has something to answer');
  });

  it('counts a bot at least once, never "0 from" it', () => {
    const bot = prAsk({ kind: 'comment', id: 'z', bot: true, author: 'CodeRabbit', comments: 0 });
    expect(askedSummaryOf([bot])).toBe('1 from CodeRabbit');
    expect(roundAskTitleOf({ n: 2, asked: [bot] })).toBe('Round 2: 1 from CodeRabbit to answer');
  });

  it("counts a word on the conversation as a comment, and names the person's note and a run that stopped", () => {
    const word = prAsk({ id: 'IC_9', kind: 'conversation', author: 'maint', comments: null });
    const note = prAsk({
      id: null,
      kind: 'note',
      author: 'Your note',
      excerpt: 'Answer the maintainer',
      comments: null,
    });
    const stopped = prAsk({ id: null, kind: 'run_ended', author: 'Your agent', excerpt: 'It stopped', comments: null });
    expect(askedSummaryOf([word, note])).toBe('1 comment, your note');
    expect(roundAskTitleOf({ n: 4, asked: [word, note] })).toBe('Round 4: a comment to answer');
    expect(askedSummaryOf([note])).toBe('Your note');
    expect(roundAskTitleOf({ n: 4, asked: [note] })).toBe('Round 4: your note to your agent');
    // A note the person's own agent wrote when it started the run is its own.
    const agents = { ...note, kind: 'agent_note', author: 'Your agent' };
    expect(askedSummaryOf([word, agents])).toBe('1 comment, your agent’s note');
    expect(roundAskTitleOf({ n: 4, asked: [agents] })).toBe('Round 4: your agent’s note');
    expect(askedSummaryOf([stopped])).toBe('Your agent’s run stopped without sending');
    expect(roundAskTitleOf({ n: 4, asked: [stopped] })).toBe('Round 4: your agent’s run stopped without sending');
  });

  it('titles the box by what the round lists, never "has something to answer" while it lists anything', () => {
    const stopped = prAsk({ id: null, kind: 'run_ended', author: 'Your agent', excerpt: 'It stopped', comments: null });
    const page = { ...prContribute.asked, rounds: [prRound({ asked: [stopped] })] };
    expect(box(page)).toMatchObject({
      title: 'Round 2: your agent’s run stopped without sending',
      actions: [{ id: 'startRound', label: 'Start round 2' }],
    });
  });
});

describe('sending a round', () => {
  it('counts only the replies that will be posted', () => {
    expect(sendRoundLabelOf(prRoundReady)).toBe('Send round 2: 2 commits and 8 replies');
    expect(sendRoundLabelOf({ n: 4, commits: 1, replies: [] })).toBe('Send round 4: 1 commit');
    expect(sendRoundLabelOf({ n: 4, commits: null, replies: [] })).toBe('Send round 4');
  });

  it('marks the newest sent round as with the maintainers, and as merged after a merge', () => {
    const round = prReview.sent.rounds[0];
    expect(sentRoundMarkOf(round, prReview.sent)).toBe('With the maintainers');
    expect(sentRoundMarkOf(round, prEnds.merged)).toBe('Merged');
    expect(sentRoundMarkOf(prReview.sent.rounds[1], prReview.sent)).toBe('Done');
  });

  it('says why a round was marked as not needed', () => {
    expect(notNeededLineOf('FAILS_ON_BASE')).toBe(
      'You marked it as not needed: the checks fail on the main branch too.',
    );
    expect(notNeededLineOf(null)).toBe('You marked it as not needed.');
  });

  it('says who closed it: the person, or GitRanks when it is not needed any more', () => {
    expect(notNeededLineOf('ASKS_NOTHING', 'PERSON')).toMatch(/^You marked it as not needed/);
    expect(notNeededLineOf('ASKS_NOTHING', 'GITRANKS')).toBe('Not needed any more.');
    // An older API does not say who: the person, as before.
    expect(notNeededLineOf('ASKS_NOTHING', null)).toMatch(/^You marked it as not needed/);
  });

  it('opens a round not needed again only while the pull request is open and no other round is', () => {
    const closed = prRound({ n: 1, state: 'NOT_NEEDED' });
    expect(reopensRounds({ box: 'WITH_MAINTAINERS', rounds: [closed] })).toBe(true);
    expect(reopensRounds({ box: 'ROUND_WAITING', rounds: [closed, prRound({ n: 2, state: 'WAITING' })] })).toBe(false);
    expect(reopensRounds({ box: 'MERGED', rounds: [closed] })).toBe(false);
    expect(reopensRounds({ box: 'CLOSED', rounds: [closed] })).toBe(false);
  });
});

describe('the checks line', () => {
  it('has four counts, each left out when zero or not known', () => {
    expect(checkChipsOf(prChecks).map((chip) => chip.text)).toEqual([
      '11 pass',
      '1 your agent can fix',
      '1 needs you',
      '3 not yours to fix',
    ]);
    expect(checkChipsOf({ pass: 12, agentCanFix: 0, needsYou: null, notYours: 2, rows: [] }).map((c) => c.key)).toEqual(
      ['pass', 'NOT_YOURS'],
    );
  });
});

describe('the two cards', () => {
  it('draws the change quiet until it is written', () => {
    expect(changeCardOf(prStages.fixing)).toEqual({ text: 'Not written yet.', link: false, quiet: true });
    expect(changeCardOf(prStages.walkthrough)).toEqual({
      text: '4 files changed: 86 lines added, 12 removed.',
      link: true,
      quiet: false,
    });
  });

  it('leaves out a side of the change with nothing in it, never "0 lines"', () => {
    const card = (added: number, removed: number) =>
      changeCardOf({
        box: 'OPEN',
        change: { ...prStages.walkthrough.change, files: 1, added, removed },
      } as PullRequestPage).text;
    expect(card(3, 0)).toBe('1 file changed: 3 lines added.');
    expect(card(0, 1)).toBe('1 file changed: 1 line removed.');
    expect(card(0, 0)).toBe('1 file changed.');
  });

  it('leaves no gap before the full stop when the day is not known', () => {
    const walkthrough = { ...prStages.open.walkthrough, passedAt: 'not a date' };
    expect(walkthroughCardOf({ ...prStages.open, walkthrough } as PullRequestPage, PR_NOW).text).toBe(
      'Passed. 3 people read it. Your answers are shared.',
    );
  });

  it('follows the walkthrough from written to shared', () => {
    const card = (page: PullRequestPage) => walkthroughCardOf(page, PR_NOW).text;
    expect(card(prStages.fixing)).toBe('Written after the fix.');
    expect(card(prStages.writing)).toBe('Being written.');
    expect(card(prStages.walkthrough)).toBe('4 questions, not started.');
    expect(card(prStages.partly)).toBe('2 of 4 questions answered.');
    expect(card(prStages.approve)).toBe('Passed today. Private until the pull request opens.');
    expect(card(prStages.open)).toBe('Passed on 21 Oct. 3 people read it. Your answers are shared.');
    expect(walkthroughCardOf(prStages.open, PR_NOW).link).toBe(true);
  });
});

describe('the box', () => {
  it('names the agent at work, and needs nothing', () => {
    expect(box(prStages.fixing, { agent: 'Claude Code' }).title).toBe('Claude Code is fixing the issue');
    expect(box(prStages.fixing).title).toBe('Your agent is fixing the issue');
    expect(box(prContribute.fixing).title).toBe('The hosted agent is fixing the issue');
    expect(box(prStages.fixing).actions).toEqual([]);
    expect(box(prStages.fixing).note).toContain('Nothing is needed from you');
    expect(box(prStages.writing).title).toBe('The fix is ready. Your agent is writing its walkthrough');
    expect(box(prStages.rewriting).title).toBe('Your agent is rewriting the walkthrough');
  });

  it('starts or continues the walkthrough', () => {
    expect(box(prStages.walkthrough)).toMatchObject({
      title: 'Answer 4 questions about the fix',
      actions: [{ id: 'walkthrough', label: 'Start the walkthrough' }],
    });
    expect(box(prStages.partly).text).toBe('You answered 2 of 4. After them, the pull request is yours to approve.');
    expect(box(prStages.partly).actions[0].label).toBe('Continue the walkthrough');
  });

  it('opens Approve, and shows the opening in five parts', () => {
    expect(box(prStages.approve)).toMatchObject({
      title: 'Read the change and open the pull request',
      actions: [{ id: 'approve', label: 'Write the pull request' }],
    });
    expect(box(prStages.approve).text).toMatch(/^You finished the walkthrough today\./);
    // A day that is not known leaves no gap before the full stop.
    const undated = {
      ...prStages.approve,
      walkthrough: { ...prStages.approve.walkthrough, passedAt: 'x' },
    } as PullRequestPage;
    expect(box(undated).text).toMatch(/^You finished the walkthrough\. Nothing/);
    expect(box(prStages.opening).title).toBe('Opening your pull request');
    expect(ids(prStages.opening)).toEqual(['veto']);
    expect(openingStepOf(4).line).toBe('Step 4 of 5 · sending your change to GitHub');
    expect(openingStepOf(null).step).toBe(1);
    expect(openingStepOf(9).step).toBe(5);
  });

  it('offers the lesson after an open or merged Learn pull request, and a similar issue without one', () => {
    expect(ids(prStages.open)).toEqual(['lessonQuestions', 'lessonIssues', 'course']);
    expect(ids(prPage({ ...prStages.open, lessonToAsk: false }))).toEqual(['lessonIssues', 'course']);
    expect(ids(prStages.noLessonMerged)).toEqual(['similar', 'issues']);
    expect(box(prStages.merged).title).toBe('Merged. Your code is in harbor-kit/relay');
    expect(box(prEnds.merged).title).toBe('Merged after 2 rounds. Your code is in harbor-kit/relay');
  });

  it('gives a waiting round the prompt for an own agent, and a button for a hosted one', () => {
    expect(box(prReview.asked, { agent: 'Claude Code' })).toMatchObject({
      title: 'Round 2: a review, a comment, 5 from CodeRabbit and 1 failing check to answer',
      prompt: 'Do round 2 of https://github.com/harbor-kit/relay/pull/58 with GitRanks',
      actions: [],
    });
    expect(box(prReview.asked, { agent: 'Claude Code' }).text).toMatch(/^Paste this in Claude Code\./);
    expect(box(prContribute.asked)).toMatchObject({
      prompt: null,
      actions: [{ id: 'startRound', label: 'Start round 2' }],
    });
  });

  it('sends a ready round as a whole, or sends it back', () => {
    expect(box(prReview.ready)).toMatchObject({
      title: 'Round 2 is ready: read it, then send it',
      actions: [
        { id: 'sendRound', label: 'Send round 2: 2 commits and 8 replies' },
        { id: 'sendBack', label: 'Send it back to your agent' },
      ],
    });
    expect(box(prReview.ready).text).toContain('made 2 commits and drafted 9 replies, and you left 1 out');
    expect(box(prReview.working).title).toBe('Your agent is working on round 2');
  });

  it("waits for the maintainers: Learn's ways on, Contribute's nothing to do", () => {
    expect(box(prReview.sent)).toMatchObject({
      title: 'Round 2 is sent. Waiting for the maintainers',
      note: 'Nothing is needed from you.',
    });
    expect(ids(prReview.sent)).toEqual(['lessonQuestions', 'lessonIssues', 'course']);
    expect(box(prReview.sent).text).toContain('went to the same pull request today');
    const undatedSent = prPage({
      ...prReview.sent,
      rounds: prReview.sent.rounds.map((round) => (round.n === 2 ? { ...round, sentAt: null } : round)),
    });
    expect(box(undatedSent).text).toContain('went to the same pull request. We keep');
    expect(ids(prPage({ ...prReview.sent, lesson: null }))).toEqual([]);
    expect(ids(prPage({ ...prReview.sent, made: 'CONTRIBUTE', lesson: null }))).toEqual([]);
  });

  it('puts one thing only the person can do in the box, with its own action', () => {
    expect(box(prOnlyYouPage('cla'))).toMatchObject({
      title: 'Sign the project’s agreement',
      actions: [{ id: 'onlyYou', label: 'Sign it', url: 'https://cla.example.org/harbor-kit/relay' }],
    });
    expect(ids(prOnlyYouPage('dco'))).toEqual(['onlyYou', 'onlyYouAlt']);
    expect(box(prOnlyYouPage('replies_failed')).actions.map((action) => action.label)).toEqual([
      'Post them as one comment',
      'Try again',
    ]);
    expect(onlyYouWordsOf({ kind: 'brand_new', url: null })).toMatchObject({
      title: 'Only you can do this',
      action: null,
    });
  });

  it('ends quietly, with one way on', () => {
    expect(box(prEnds.closed)).toMatchObject({
      quiet: true,
      title: 'Closed without merging',
      textLink: { label: 'See it on GitHub', url: 'https://github.com/harbor-kit/relay/pull/58' },
      actions: [{ id: 'issues', label: 'Back to Issues' }],
    });
    expect(box(prEnds.closed).text).toContain('The walkthrough you finished stays in your progress.');
    expect(box(prEnds.stopped).title).toBe('GitRanks work on this pull request stopped');
    expect(box(prEnds.stoppedEarly)).toMatchObject({
      title: 'The agent stopped before a pull request',
      actions: [{ id: 'retry', label: 'Try again' }, { id: 'issues' }],
    });
    expect(box(prContribute.stoppedAtLimit, { stoppedAtLimit: true })).toMatchObject({
      quiet: true,
      title: 'Round 2 stopped at your limit',
      actions: [
        { id: 'retry', label: 'Try again' },
        { id: 'github', label: 'Finish it by hand on GitHub', url: 'https://github.com/harbor-kit/relay/pull/58' },
      ],
    });
    expect(box(prEnds.mergedSkipped).title).toBe('Merged after 2 rounds. Your code is in harbor-kit/relay');
    expect(box(prEnds.discarded)).toMatchObject({ quiet: true, title: 'You discarded this fix' });
  });

  it('never says lesson for a fix with no lesson', () => {
    for (const page of [prStages.noLesson, prStages.noLessonMerged]) {
      const words = box(page);
      expect(JSON.stringify(words)).not.toMatch(/lesson/i);
    }
  });

  it('has no long dash in any words it shows', () => {
    const pages = [
      ...Object.values(prStages),
      ...Object.values(prReview),
      ...Object.values(prEnds),
      ...Object.values(prContribute),
      ...['cla', 'dco', 'conversation', 'title', 'github', 'bot_blocked', 'replies_failed'].map(prOnlyYouPage),
    ];
    for (const page of pages) expect(JSON.stringify(box(page))).not.toContain('—');
  });
});

describe('how a fix ended, read from its first attempt', () => {
  const attempt = {
    kind: 'FIRST',
    runner: 'MCP',
    state: 'STOPPED',
    endReason: null,
    endDetail: null,
    submit: null,
  } as unknown as Parameters<typeof endingOf>[0];
  const note = 'Your fork has no develop branch. Add it, then approve again here.';

  it('a submission GitHub refused says so, with our note, and never blames the agent', () => {
    const ending = endingOf({
      ...attempt,
      endReason: 'SUBMIT_FAILED',
      endDetail: 'forbidden',
      submit: { lastError: { reason: 'forbidden', note, at: '2026-12-01T00:00:00Z' } },
    } as never);
    expect(ending).toEqual({ kind: 'submit_failed', text: note });
    const words = boxOf(prEnds.stoppedEarly, { now: PR_NOW, ending });
    expect(words.title).toBe('The pull request could not be opened');
    expect(words.text).toBe(note);
    expect(words.title).not.toMatch(/agent/);
    // Without its note: still GitHub's refusal, not the agent's stop.
    expect(endingOf({ ...attempt, endReason: 'SUBMIT_FAILED' } as never)?.text).toMatch(/GitHub refused/);
  });

  it('a no-go says the agent decided, with its own reason, and leads back to Issues', () => {
    const reason = 'The agreed fix will not fit in 400 changed lines and 15 files.';
    const ending = endingOf({ ...attempt, endReason: 'NO_GO', endDetail: reason } as never);
    expect(ending).toEqual({ kind: 'no_go', text: reason });
    const words = boxOf({ ...prEnds.stoppedEarly, hosted: true }, { now: PR_NOW, ending });
    expect(words.title).toBe('The hosted agent decided not to fix this issue');
    expect(words.text).toBe(`Its reason: ${reason} Nothing reached GitHub, and it does not count against you.`);
    expect(words.actions.map((action) => action.id)).toEqual(['issues', 'retry']);
    // The note on a verdict written at the check's limit is left out; a cut reason keeps its ellipsis.
    const atLimit = endingOf({
      ...attempt,
      endReason: 'NO_GO',
      endDetail: "Too big to finish… Decided at the check's budget limit.",
    } as never);
    expect(atLimit).toEqual({ kind: 'no_go', text: 'Too big to finish…' });
    expect(boxOf(prEnds.stoppedEarly, { now: PR_NOW, ending: atLimit }).text).toMatch(
      /^Its reason: Too big to finish… /,
    );
  });

  it('a no-go with no verdict is a stop, never "decided"', () => {
    const stop = { kind: 'stopped', text: 'The run ended without a verdict.' };
    for (const endDetail of ['no_verdict', 'no_go', null]) {
      expect(endingOf({ ...attempt, endReason: 'NO_GO', endDetail } as never)).toEqual(stop);
    }
    const ranOut = endingOf({
      ...attempt,
      endReason: 'NO_GO',
      endDetail: "No verdict: the check's $0.60 budget ran out.",
    } as never);
    expect(ranOut).toEqual({ kind: 'stopped', text: 'Stopped: ran out of budget while checking the issue.' });
  });

  it("an issue the person's own agent gave back with a note gives its note as the reason", () => {
    const note = 'The change needs a new storage layer.';
    const ending = endingOf({ ...attempt, endReason: 'RELEASED', endDetail: `too_big: ${note}` } as never);
    expect(ending).toEqual({ kind: 'no_go', text: note });
    expect(boxOf(prEnds.stoppedEarly, { now: PR_NOW, ending }).title).toBe('The agent decided not to fix this issue');
    expect(endingOf({ ...attempt, endReason: 'RELEASED', endDetail: 'too_big' } as never)).toEqual({
      kind: 'stopped',
      text: 'Your agent gave the issue back.',
    });
  });

  it('any other stop before a pull request says why, with its detail only in words', () => {
    const key = endingOf({ ...attempt, endReason: 'KEY_INVALID', endDetail: 'authentication_error' } as never);
    expect(key).toEqual({ kind: 'stopped', text: 'Anthropic refused your Claude key, so the agent could not go on.' });
    const words = boxOf(prEnds.stoppedEarly, { now: PR_NOW, ending: key });
    expect(words.title).toBe('The agent stopped before a pull request');
    expect(words.text).toBe(`${key?.text} Nothing reached GitHub, and it does not count against you.`);
    expect(words.actions.map((action) => action.id)).toEqual(['retry', 'issues']);
    expect(endingOf({ ...attempt, endReason: 'FAILED', endDetail: 'session_gone' } as never)).toEqual({
      kind: 'stopped',
      text: 'The agent session failed before it finished.',
    });
    expect(
      endingOf({ ...attempt, endReason: 'CHECKS_FAILED', endDetail: 'max_changed_lines, max_files' } as never),
    ).toEqual({
      kind: 'stopped',
      text: 'The change failed one of our checks, so it was not sent for review. Over your limit of changed lines, over your limit of files.',
    });
    expect(endingOf({ ...attempt, endReason: 'CLAIM_LOST', endDetail: 'closed' } as never)?.text).toMatch(
      / The issue was closed\.$/,
    );
    expect(endingOf({ ...attempt, endReason: 'FAILED', endDetail: 'The sandbox could not start.' } as never)).toEqual({
      kind: 'stopped',
      text: 'The agent session failed before it finished. The sandbox could not start.',
    });
    // No reason on the attempt: the box as before.
    expect(endingOf(attempt)).toBeNull();
    expect(box(prEnds.stoppedEarly).text).toBe('Nothing reached GitHub, and it does not count against you.');
  });

  it('a review that ran out is not "you discarded"; it names the wait', () => {
    const ending = endingOf({ ...attempt, state: 'DISCARDED', endReason: 'REVIEW_EXPIRED' } as never);
    expect(ending?.kind).toBe('expired');
    const words = boxOf(prEnds.discarded, { now: PR_NOW, ending });
    expect(words.title).toBe('The review ended before the pull request was sent');
    expect(words.text).toMatch(/^It waited 48 hours for a review/);
    expect(box(prEnds.discarded).title).toBe('You discarded this fix');
  });

  it('a send that came back to the review says why, and offers to send it again', () => {
    const ending = endingOf({
      ...attempt,
      state: 'REVIEW',
      submit: { lastError: { reason: 'fork_base_missing', note, at: '2026-12-01T00:00:00Z' } },
    } as never);
    expect(ending).toEqual({ kind: 'bounced', text: note });
    const words = boxOf(prStages.approve, { now: PR_NOW, ending });
    expect(words.title).toBe('Your last send did not open the pull request');
    expect(words.text).toContain(note);
    expect(words.actions.map((action) => action.id)).toEqual(['approve']);
    // A review with no failed send is the plain box.
    expect(endingOf({ ...attempt, state: 'REVIEW' } as never)).toBeNull();
    // A send-back after the failed send: the agent's new version reached the review again, never sent.
    const failed = { reason: 'no_answer', note, at: '2026-12-01T00:00:00Z' };
    const events = [
      { state: 'REVIEW', detail: 'submit: no_answer', at: '2026-12-01T00:00:00Z' },
      { state: 'RUNNING', detail: 'sent back to the agent (1 of 3)', at: '2026-12-01T01:00:00Z' },
      { state: 'REVIEW', detail: null, at: '2026-12-01T02:00:00Z' },
    ];
    expect(endingOf({ ...attempt, state: 'REVIEW', submit: { lastError: failed }, events } as never)).toBeNull();
    expect(
      endingOf({ ...attempt, state: 'REVIEW', submit: { lastError: failed }, events: events.slice(0, 1) } as never),
    ).toEqual({ kind: 'bounced', text: note });
  });
});

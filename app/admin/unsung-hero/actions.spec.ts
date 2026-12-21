import { beforeEach, describe, expect, it, vi } from 'vitest';

import { answerBy, jsonResponse, NOT_FOUND_ANSWER, sentOf } from './__fixtures__/api';
import {
  APPLICATIONS,
  boardOf,
  boardWithApplications,
  CHECKED,
  liveCheckOf,
  NO_RECEIPT,
  NOT_TOLD,
  slotOf,
} from './__fixtures__/board';
import { APPLICATION_NOT_FOUND_TEXT, REFUSAL_TEXT } from './admin-copy';
import type { AdminState } from './admin-state';
import type { HeroBoardFragment } from '@/lib/unsung-hero/graphql/admin-board.generated';

const { auth, signedFetch } = vi.hoisted(() => ({ auth: vi.fn(), signedFetch: vi.fn() }));
vi.mock('server-only', () => ({}));
vi.mock('@/auth', () => ({ auth }));
vi.mock('@/lib/signed-fetch', () => ({ signedFetch }));

const { pressAdmin } = await import('./actions');

const ADMIN = { user: { githubLogin: 'octocat', email: 'octocat@example.com' } };
const BEFORE: AdminState = { board: boardOf(), notice: null, check: null };
/** The board the API answers after a press: one row fewer. */
const AFTER: HeroBoardFragment = boardOf({ shortlist: [CHECKED] });

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  return data;
};

const answers = (operation: string, field: string, value: unknown) =>
  answerBy(signedFetch, {
    [operation]: () => jsonResponse({ data: { [field]: value } }),
    UnsungHeroAdmin: () => jsonResponse({ data: { unsungHeroAdmin: AFTER } }),
  });

const operations = () => sentOf(signedFetch).map(({ operation }) => operation);

beforeEach(() => {
  auth.mockReset().mockResolvedValue(ADMIN);
  signedFetch.mockReset();
});

describe('Skip', () => {
  const skip = form({ intent: 'skip', repoGithubId: '92718271' });

  it('skips the candidate as the signed-in admin, then answers the board as it now is', async () => {
    answers('UnsungHeroSkip', 'unsungHeroSkip', { ok: true, refusal: null, slot: null });
    const state = await pressAdmin(BEFORE, skip);

    expect(sentOf(signedFetch)).toEqual([
      {
        operation: 'UnsungHeroSkip',
        variables: { repoGithubId: '92718271' },
        source: 'client',
        githubLogin: 'octocat',
        accountEmail: 'octocat@example.com',
      },
      expect.objectContaining({ operation: 'UnsungHeroAdmin', source: 'client' }),
    ]);
    expect(state.board).toEqual(AFTER);
    expect(state.notice).toEqual({
      intent: 'skip',
      tone: 'done',
      text: 'Skipped hubot/size-watch: it is not listed again.',
    });
  });

  it('says why a skip was refused', async () => {
    answers('UnsungHeroSkip', 'unsungHeroSkip', { ok: false, refusal: 'NOT_ON_SHORTLIST', slot: null });
    const state = await pressAdmin(BEFORE, skip);
    expect(state.notice).toEqual({ intent: 'skip', tone: 'refused', text: REFUSAL_TEXT.NOT_ON_SHORTLIST });
    expect(state.board).toEqual(AFTER);
  });
});

describe('Live check', () => {
  it("reads the candidate's package now and keeps the answer, the maintainer's first name with it", async () => {
    const check = liveCheckOf();
    answers('UnsungHeroLiveCheck', 'unsungHeroLiveCheck', { refusal: null, check });
    const state = await pressAdmin(
      BEFORE,
      form({ intent: 'live-check', repoGithubId: '149283910', packageName: ' ref-hook ' }),
    );

    expect(sentOf(signedFetch)[0]).toMatchObject({
      operation: 'UnsungHeroLiveCheck',
      variables: { repoGithubId: '149283910', packageName: 'ref-hook' },
    });
    expect(state.check).toEqual({ repoGithubId: '149283910', check, refusal: null });
    expect(state.notice).toMatchObject({ intent: 'live-check', tone: 'done' });
  });

  it('asks for the listed package when none is named, and says why nothing was read', async () => {
    answers('UnsungHeroLiveCheck', 'unsungHeroLiveCheck', { refusal: 'OTHER_PACKAGE', check: null });
    const state = await pressAdmin(BEFORE, form({ intent: 'live-check', repoGithubId: '149283910', packageName: '' }));
    expect(sentOf(signedFetch)[0].variables).toEqual({ repoGithubId: '149283910', packageName: null });
    expect(state.check).toEqual({ repoGithubId: '149283910', check: null, refusal: 'OTHER_PACKAGE' });
    expect(state.notice).toEqual({ intent: 'live-check', tone: 'refused', text: REFUSAL_TEXT.OTHER_PACKAGE });
  });
});

describe('Schedule', () => {
  const press = form({
    intent: 'schedule',
    repoGithubId: '149283910',
    week: '2026-W45',
    registry: 'NPM',
    name: 'ref-hook',
    line: 'Ships inside @example/dialog',
    reason: '  ',
    text: 'Keeps a ref current.',
  });

  it('schedules with the words as written, a blank reason as none, and the session’s email beside the login', async () => {
    const slot = slotOf({
      id: 'a1',
      status: 'SCHEDULED',
      week: '2026-W45',
      startsAt: '2026-11-02T00:00:00.000Z',
      endsAt: '2026-11-09T00:00:00.000Z',
    });
    answers('UnsungHeroSchedule', 'unsungHeroSchedule', { ok: true, refusal: null, slot });
    const state = await pressAdmin(BEFORE, press);

    expect(sentOf(signedFetch)[0]).toEqual({
      operation: 'UnsungHeroSchedule',
      variables: {
        input: {
          repoGithubId: '149283910',
          week: '2026-W45',
          registry: 'NPM',
          name: 'ref-hook',
          line: 'Ships inside @example/dialog',
          reason: null,
          text: 'Keeps a ref current.',
          headsUp: true,
        },
      },
      source: 'client',
      githubLogin: 'octocat',
      accountEmail: 'octocat@example.com',
    });
    expect(state.notice?.text).toBe(
      'Scheduled mona/scroll-guard for Nov 2 – 8. The heads-up goes to the maintainer 4 days before.',
    );
  });

  it('with the heads-up off: sends headsUp false and no reason, and says the maintainer gets no email', async () => {
    const slot = slotOf({
      status: 'SCHEDULED',
      noHeadsUp: true,
      headsUp: null,
      week: '2026-W45',
      startsAt: '2026-11-02T00:00:00.000Z',
      endsAt: '2026-11-09T00:00:00.000Z',
    });
    answers('UnsungHeroSchedule', 'unsungHeroSchedule', { ok: true, refusal: null, slot });
    const off = form({
      intent: 'schedule',
      repoGithubId: '149283910',
      week: '2026-W45',
      registry: 'PYPI',
      name: 'ref-hook',
      line: 'Ships inside @example/dialog',
      reason: 'left over from before',
      text: 'Keeps a ref current.',
      headsUp: 'false',
    });
    const state = await pressAdmin(BEFORE, off);
    expect(sentOf(signedFetch)[0].variables).toEqual({
      input: expect.objectContaining({ registry: 'PYPI', headsUp: false, reason: null }),
    });
    expect(state.notice?.text).toBe(
      'Scheduled mona/scroll-guard for Nov 2 – 8 with no heads-up: the maintainer gets no email before the week.',
    );
  });

  it.each(['TOO_LATE', 'WEEK_TAKEN', 'LIVE_CHECK_STALE', 'NO_EMAIL', 'UNLINKED', 'BAD_TEXT'] as const)(
    'shows the refusal %s as its own words',
    async (refusal) => {
      answers('UnsungHeroSchedule', 'unsungHeroSchedule', { ok: false, refusal, slot: null });
      const state = await pressAdmin(BEFORE, press);
      expect(state.notice).toEqual({ intent: 'schedule', tone: 'refused', text: REFUSAL_TEXT[refusal] });
    },
  );
});

describe('Cancel and Mark notified', () => {
  it('cancels a slot by its id', async () => {
    answers('UnsungHeroCancel', 'unsungHeroCancel', {
      ok: true,
      refusal: null,
      slot: { ...NOT_TOLD, status: 'CANCELLED' },
    });
    const state = await pressAdmin(BEFORE, form({ intent: 'cancel', id: NOT_TOLD.id }));
    expect(sentOf(signedFetch)[0]).toMatchObject({ operation: 'UnsungHeroCancel', variables: { id: NOT_TOLD.id } });
    expect(state.notice).toEqual({ intent: 'cancel', tone: 'done', text: 'Cancelled mona/hide-rest (Nov 9 – 15).' });
  });

  it('says why a locked slot cannot be cancelled', async () => {
    answers('UnsungHeroCancel', 'unsungHeroCancel', { ok: false, refusal: 'NOT_CANCELLABLE', slot: null });
    const state = await pressAdmin(BEFORE, form({ intent: 'cancel', id: NO_RECEIPT.id }));
    expect(state.notice).toEqual({ intent: 'cancel', tone: 'refused', text: REFUSAL_TEXT.NOT_CANCELLABLE });
    expect(state.notice?.text).toContain('maintainer was told, or may have been');
  });

  it('marks a heads-up with no receipt as sent, and says why it could not', async () => {
    answers('UnsungHeroMarkNotified', 'unsungHeroMarkNotified', {
      ok: true,
      refusal: null,
      slot: { ...NO_RECEIPT, status: 'NOTIFIED' },
    });
    const state = await pressAdmin(BEFORE, form({ intent: 'mark-notified', id: NO_RECEIPT.id }));
    expect(operations()).toEqual(['UnsungHeroMarkNotified', 'UnsungHeroAdmin']);
    expect(state.notice?.text).toBe('Marked the heads-up of octo-dev/static-copy (Nov 2 – 8) as sent.');

    signedFetch.mockReset();
    answers('UnsungHeroMarkNotified', 'unsungHeroMarkNotified', { ok: false, refusal: 'NOT_MARKABLE', slot: null });
    expect((await pressAdmin(BEFORE, form({ intent: 'mark-notified', id: NO_RECEIPT.id }))).notice).toEqual({
      intent: 'mark-notified',
      tone: 'refused',
      text: REFUSAL_TEXT.NOT_MARKABLE,
    });
  });
});

describe('Applications', () => {
  const WITH = { board: boardWithApplications(), notice: null, check: null } satisfies AdminState;
  const owner = APPLICATIONS.inReview[3];

  it('a live check from an application names it, and the check is kept for its dialog alone', async () => {
    const check = liveCheckOf({ package: { registry: 'NPM', name: 'tiny-clamp' } });
    answers('UnsungHeroLiveCheck', 'unsungHeroLiveCheck', { refusal: null, check });
    const state = await pressAdmin(
      WITH,
      form({ intent: 'live-check', repoGithubId: '310442211', packageName: 'tiny-clamp', applicationId: owner.id }),
    );
    expect(sentOf(signedFetch)[0].variables).toEqual({
      repoGithubId: '310442211',
      packageName: 'tiny-clamp',
      applicationId: owner.id,
    });
    expect(state.check).toEqual({ repoGithubId: '310442211', applicationId: owner.id, check, refusal: null });
  });

  it('schedules from an application: the input names it', async () => {
    const slot = slotOf({ status: 'SCHEDULED', repo: { ...slotOf().repo, nameWithOwner: 'octocat/tiny-clamp' } });
    answers('UnsungHeroSchedule', 'unsungHeroSchedule', { ok: true, refusal: null, slot });
    await pressAdmin(
      WITH,
      form({
        intent: 'schedule',
        repoGithubId: '310442211',
        week: '2026-W46',
        registry: 'NPM',
        name: 'tiny-clamp',
        line: 'Clamps every date picker',
        text: 'Keeps a number in its range.',
        headsUp: 'false',
        applicationId: owner.id,
      }),
    );
    expect(sentOf(signedFetch)[0].variables).toEqual({
      input: expect.objectContaining({ repoGithubId: '310442211', headsUp: false, applicationId: owner.id }),
    });
  });

  it('an application no longer in review says so in its own words', async () => {
    answers('UnsungHeroSchedule', 'unsungHeroSchedule', { ok: false, refusal: 'NOT_FOUND', slot: null });
    const state = await pressAdmin(
      WITH,
      form({
        intent: 'schedule',
        repoGithubId: '310442211',
        week: '2026-W46',
        registry: 'NPM',
        name: 'tiny-clamp',
        line: 'l',
        text: 't',
        applicationId: owner.id,
      }),
    );
    expect(state.notice).toEqual({ intent: 'schedule', tone: 'refused', text: APPLICATION_NOT_FOUND_TEXT });
  });

  it('Not picked: by the application’s id, then the board again', async () => {
    answers('UnsungHeroApplicationNotPicked', 'unsungHeroApplicationNotPicked', {
      ok: true,
      refusal: null,
      application: { ...owner, status: 'NOT_PICKED' },
    });
    const state = await pressAdmin(WITH, form({ intent: 'not-picked', id: owner.id }));
    expect(sentOf(signedFetch)[0]).toMatchObject({
      operation: 'UnsungHeroApplicationNotPicked',
      variables: { id: owner.id },
      githubLogin: 'octocat',
    });
    expect(operations()).toEqual(['UnsungHeroApplicationNotPicked', 'UnsungHeroAdmin']);
    expect(state.notice).toEqual({
      intent: 'not-picked',
      tone: 'done',
      text: 'Not picked: octocat/tiny-clamp. They see it on their page and can apply again.',
    });
  });

  it('Not picked refused: the application had moved on', async () => {
    answers('UnsungHeroApplicationNotPicked', 'unsungHeroApplicationNotPicked', {
      ok: false,
      refusal: 'NOT_FOUND',
      application: null,
    });
    const state = await pressAdmin(WITH, form({ intent: 'not-picked', id: owner.id }));
    expect(state.notice).toEqual({ intent: 'not-picked', tone: 'refused', text: APPLICATION_NOT_FOUND_TEXT });
  });
});

describe('a press that does not go through', () => {
  const cancel = form({ intent: 'cancel', id: NOT_TOLD.id });

  it('the API answers "not found" (not an admin): nothing changed, the board is kept, nothing more is asked', async () => {
    auth.mockResolvedValue({ user: { githubLogin: 'someone' } });
    signedFetch.mockResolvedValue(jsonResponse(NOT_FOUND_ANSWER));
    const state = await pressAdmin(BEFORE, cancel);
    expect(operations()).toEqual(['UnsungHeroCancel']);
    expect(state.board).toBe(BEFORE.board);
    expect(state.notice).toMatchObject({ intent: 'cancel', tone: 'failed' });
  });

  it('nobody signed in: nothing is asked', async () => {
    auth.mockResolvedValue(null);
    const state = await pressAdmin(BEFORE, cancel);
    expect(signedFetch).not.toHaveBeenCalled();
    expect(state.notice).toMatchObject({ tone: 'failed' });
  });

  it('a query the API cannot read is a plain failure, not a refusal of the viewer', async () => {
    signedFetch.mockResolvedValue(
      jsonResponse({ errors: [{ message: 'Cannot query field "unsungHeroCancel"' }] }, 400),
    );
    const state = await pressAdmin(BEFORE, cancel);
    expect(state.notice).toEqual({
      intent: 'cancel',
      tone: 'failed',
      text: 'Not done: the API could not take this request.',
    });
  });

  it('the API does not answer: says it may or may not have gone through', async () => {
    signedFetch.mockRejectedValue(new Error('down'));
    const state = await pressAdmin(BEFORE, cancel);
    expect(state.notice?.text).toContain('may or may not have gone through');
    expect(state.board).toBe(BEFORE.board);
  });

  it('the board cannot be read again: the press’s answer stands, with the page’s board and a note', async () => {
    answerBy(signedFetch, {
      UnsungHeroCancel: () => jsonResponse({ data: { unsungHeroCancel: { ok: true, refusal: null, slot: NOT_TOLD } } }),
      UnsungHeroAdmin: () => jsonResponse({}, 502),
    });
    const state = await pressAdmin(BEFORE, cancel);
    expect(state.board).toBe(BEFORE.board);
    expect(state.notice?.tone).toBe('done');
    expect(state.notice?.text).toMatch(/could not be read again: reload the page\.$/);
  });

  it.each([
    [{ intent: 'publish', id: NOT_TOLD.id }],
    [{ intent: 'cancel', id: 'not an id!' }],
    [{ intent: 'skip' }],
    [{ intent: 'not-picked', id: 'not an id!' }],
    [{ intent: 'schedule', repoGithubId: '1', week: '2026-W45' }],
    [{ intent: 'schedule', repoGithubId: '1', week: '2026-W45', name: 'a', line: 'l', text: 't' }],
    [{ intent: 'schedule', repoGithubId: '1', week: '2026-W45', registry: 'npm', name: 'a', line: 'l', text: 't' }],
  ])('a form that names no known press changes nothing and asks nothing: %j', async (fields) => {
    expect(await pressAdmin(BEFORE, form(fields as Record<string, string>))).toBe(BEFORE);
    expect(signedFetch).not.toHaveBeenCalled();
  });
});

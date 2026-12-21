// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { FetchUserButtonForNotFoundPage, FetchUserButtonForProfilePage } from './fetch-user-button';
import { REFRESH_TOASTS } from '@/components/refresh-dialogs/refresh-messages';
import { IDENTITY_PROVIDER, TOKEN_PROVIDER } from '@/lib/auth/auth-providers';
import { UserFetchingStatus } from '@/types/generated/graphql';

// Radix measures a tooltip's trigger when it opens (on focus, as after a dialog closes); jsdom has no ResizeObserver.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const { session, toast, signIn, readStatus, sendGAEvent } = vi.hoisted(() => ({
  sendGAEvent: vi.fn(),
  session: { current: { data: null, status: 'loading' } as { data: unknown; status: string } },
  toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
  signIn: vi.fn(),
  readStatus: vi.fn<() => Promise<{ user: { fetchingStatus: string } | null }>>(),
}));

vi.mock('next-auth/react', () => ({ useSession: () => session.current, signIn }));
vi.mock('next/navigation', () => ({ useParams: () => ({ login: 'octo-dev' }), useRouter: () => ({ push: vi.fn() }) }));
vi.mock('@next/third-parties/google', () => ({ sendGAEvent }));
vi.mock('sonner', () => ({ toast }));
vi.mock('@/lib/graphql/graphql-client', () => ({ graphqlClient: readStatus }));

const TOKEN_USER = { data: { user: { githubLogin: 'mona', authMode: 'token' } }, status: 'authenticated' };
const OWNER = { data: { user: { githubLogin: 'Octo-Dev', authMode: 'identity' } }, status: 'authenticated' };
const SOMEONE = { data: { user: { githubLogin: 'mona', authMode: 'identity' } }, status: 'authenticated' };
const SIGNED_OUT = { data: null, status: 'unauthenticated' };
const NOW = Date.parse('2026-11-15T12:00:00Z');
const SECOND = 1_000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const iso = (ms: number) => new Date(ms).toISOString();

const FETCH = 'POST /api/profile/octo-dev';
const REVALIDATE = 'POST /api/revalidate';
const CLAIM = 'POST /api/daily-refresh';
const START = 'POST /api/daily-updates';
const TIMED_OUT = 'Fetching user profile took too long. Please try again later.';
const RUNNING = { user: { fetchingStatus: 'FETCHING' } };
const DONE = { user: { fetchingStatus: 'COMPLETED' } };

type Answer = { status?: number; body?: unknown };
let answers: Record<string, Answer>;
const reload = vi.fn();
const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
  const answer = answers[`${init?.method ?? 'GET'} ${url}`];
  if (!answer) {
    throw new Error('offline');
  }
  return new Response(JSON.stringify(answer.body ?? {}), { status: answer.status ?? 200 });
});
const calls = (key: string) =>
  fetchMock.mock.calls.filter(([url, init]) => `${init?.method ?? 'GET'} ${url}` === key).length;

const theButton = () => document.querySelector('[data-page] button') as HTMLButtonElement;
const label = () => theButton().textContent;
const dialogTitle = () => document.querySelector('[role="dialog"] h2')?.textContent ?? null;

describe('waiting for a profile’s fetch', () => {
  let container: HTMLDivElement;
  let root: Root;

  const settle = () => act(async () => {});
  const tick = async (ms: number) => {
    // One second at a time: each tick starts the next one.
    for (let passed = 0; passed < ms; passed += SECOND) {
      await act(async () => vi.advanceTimersByTime(SECOND));
    }
    await settle();
  };
  const mountProfile = async (props: Parameters<typeof FetchUserButtonForProfilePage>[0] = {}) => {
    await act(async () => root.render(<FetchUserButtonForProfilePage profileLogin="octo-dev" {...props} />));
    await settle();
  };
  const mountNotFound = async (props: Parameters<typeof FetchUserButtonForNotFoundPage>[0] = {}) => {
    await act(async () => root.render(<FetchUserButtonForNotFoundPage {...props} />));
    await settle();
  };
  const press = async (name?: string) => {
    const element = name
      ? [...document.querySelectorAll<HTMLElement>('button, a')].find(({ textContent }) => textContent?.trim() === name)
      : theButton();
    expect(element, name).toBeDefined();
    await act(async () => element?.click());
    await settle();
  };

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'], now: NOW });
    answers = { [FETCH]: {}, [REVALIDATE]: {} };
    fetchMock.mockClear();
    readStatus.mockReset().mockResolvedValue(RUNNING);
    reload.mockReset();
    vi.stubGlobal('fetch', fetchMock);
    vi.stubGlobal('location', { ...window.location, reload });
    for (const fn of [toast.success, toast.error, toast.info, signIn, sendGAEvent]) fn.mockReset();
    sessionStorage.clear();
    session.current = TOKEN_USER;
    container = document.createElement('div');
    container.dataset.page = '';
    document.body.append(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    document.body.innerHTML = '';
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  describe('started by a press', () => {
    it('asks every 20 s, and says something new each time the fetch still runs', async () => {
      await mountProfile();
      await press();
      expect(label()).toBe('Fetching…');
      expect(theButton().disabled).toBe(true);

      await tick(19 * SECOND);
      expect(readStatus).not.toHaveBeenCalled();
      const labels: (string | null)[] = [];
      await tick(SECOND);
      labels.push(label());
      for (let i = 0; i < 4; i++) {
        await tick(20 * SECOND);
        labels.push(label());
      }

      expect(readStatus).toHaveBeenCalledTimes(5);
      expect(labels).toEqual([
        '🚬 Still fetching',
        '👀 👀 👀',
        'Ping! Still not ready…',
        'Fetching…',
        '🚬 Still fetching',
      ]);
    });

    it('says "Checking…" until the answer, and asks again 20 s later while there is none', async () => {
      readStatus.mockReturnValue(new Promise(() => {}));
      await mountProfile();
      await press();

      await tick(20 * SECOND);
      expect(label()).toBe('Checking…');
      await tick(20 * SECOND);
      expect(readStatus).toHaveBeenCalledTimes(2);
      expect(label()).toBe('Checking…');
    });

    it('reloads once the fetch is done, after the cached page is expired, and asks no more', async () => {
      let expired: (response: Response) => void = () => {};
      readStatus.mockResolvedValue(DONE);
      await mountProfile();
      await press();
      await tick(19 * SECOND);
      fetchMock.mockImplementationOnce(() => new Promise<Response>((resolve) => (expired = resolve)));
      await tick(SECOND);

      expect(label()).toBe('Reloading…');
      expect(calls(REVALIDATE)).toBe(1);
      expect(reload).not.toHaveBeenCalled();

      await act(async () => expired(new Response('{}')));
      expect(reload).toHaveBeenCalledOnce();
      await tick(MINUTE);
      expect(readStatus).toHaveBeenCalledOnce();
      expect(label()).toBe('Reloading…');
    });

    it('stops when GitHub has no such user', async () => {
      readStatus.mockResolvedValue({ user: null });
      await mountProfile();
      await press();
      await tick(20 * SECOND);

      expect(toast.error).toHaveBeenCalledExactlyOnceWith('User not found on GitHub');
      expect(label()).toBe('Refresh');
      expect(theButton().disabled).toBe(false);
      await tick(MINUTE);
      expect(readStatus).toHaveBeenCalledOnce();
      expect(reload).not.toHaveBeenCalled();
    });

    it('gives up after 10 min, with a last check at that moment', async () => {
      await mountProfile();
      await press();
      await tick(10 * MINUTE - SECOND);
      expect(toast.error).not.toHaveBeenCalled();
      expect(readStatus).toHaveBeenCalledTimes(29);

      await tick(SECOND);
      expect(toast.error).toHaveBeenCalledExactlyOnceWith(TIMED_OUT);
      expect(readStatus).toHaveBeenCalledTimes(30);
      expect(label()).toBe('Refresh');
      await tick(MINUTE);
      expect(readStatus).toHaveBeenCalledTimes(30);
    });

    it('still reloads when that last check finds the fetch done', async () => {
      await mountProfile();
      await press();
      await tick(10 * MINUTE - SECOND);
      readStatus.mockResolvedValue(DONE);
      await tick(SECOND);

      expect(toast.error).toHaveBeenCalledExactlyOnceWith(TIMED_OUT);
      expect(reload).toHaveBeenCalledOnce();
    });

    it('goes on from its last label when pressed again after giving up', async () => {
      await mountProfile();
      await press();
      await tick(10 * MINUTE);
      // 30 checks answered "still running": the third label of four.
      await press();
      expect(label()).toBe('👀 👀 👀');
    });

    it('stops for a removed account', async () => {
      answers[FETCH] = { status: 410 };
      await mountProfile();
      await press();

      expect(toast.error).toHaveBeenCalledExactlyOnceWith(REFRESH_TOASTS.removed);
      expect(label()).toBe('Refresh');
      await tick(MINUTE);
      expect(readStatus).not.toHaveBeenCalled();
    });

    it('asks nothing after the button is gone', async () => {
      await mountProfile();
      await press();
      await tick(5 * SECOND);
      act(() => root.unmount());
      await tick(MINUTE);

      expect(readStatus).not.toHaveBeenCalled();
      root = createRoot(container);
    });
  });

  describe('already running when the page was drawn', () => {
    it('counts from when the fetch began, for anyone', async () => {
      session.current = SIGNED_OUT;
      await mountProfile({
        fetchingStatus: UserFetchingStatus.Fetching,
        fetchingUpdatedAt: NOW - 5 * MINUTE - 13 * SECOND,
      });
      expect(calls(REVALIDATE)).toBe(1);
      expect(label()).toBe('Fetching…');

      await tick(6 * SECOND);
      expect(readStatus).not.toHaveBeenCalled();
      await tick(SECOND);
      expect(readStatus).toHaveBeenCalledOnce();

      await tick(4 * MINUTE + 39 * SECOND);
      expect(toast.error).not.toHaveBeenCalled();
      await tick(SECOND);
      expect(toast.error).toHaveBeenCalledExactlyOnceWith(TIMED_OUT);
    });

    it('counts from now when the page does not say when it began', async () => {
      await mountProfile({ fetchingStatus: UserFetchingStatus.Fetching });
      await tick(19 * SECOND);
      expect(readStatus).not.toHaveBeenCalled();
      await tick(SECOND);
      expect(readStatus).toHaveBeenCalledOnce();
    });

    it('waits for none that began 10 min ago or more', async () => {
      await mountProfile({ fetchingStatus: UserFetchingStatus.Fetching, fetchingUpdatedAt: NOW - 10 * MINUTE });
      expect(label()).toBe('Refresh');
      expect(fetchMock).not.toHaveBeenCalled();
      await tick(MINUTE);
      expect(readStatus).not.toHaveBeenCalled();
    });
  });

  describe('the countdown', () => {
    const countdown = () => /Next check in \d+ s/.exec(document.body.textContent ?? '')?.[0];

    it('counts to the next check where GitRanks has no such profile', async () => {
      await mountNotFound();
      expect(countdown()).toBeUndefined();
      await press();
      expect(countdown()).toBe('Next check in 20 s');
      await tick(SECOND);
      expect(countdown()).toBe('Next check in 19 s');
      await tick(19 * SECOND);
      expect(countdown()).toBe('Next check in 20 s');
    });

    it('is not on the profile', async () => {
      await mountProfile();
      await press();
      expect(countdown()).toBeUndefined();
    });
  });

  describe('a press on their own profile', () => {
    beforeEach(() => {
      session.current = OWNER;
      // Daily updates are closed to them: today's refresh.
      answers['GET /api/daily-updates'] = { status: 404 };
      answers['GET /api/daily-refresh'] = { body: { available: true, nextAt: null } };
    });

    it.each([
      ['started', { status: 'started', nextAt: iso(NOW + 24 * HOUR) }, 'success', REFRESH_TOASTS.started],
      ['fetching', { status: 'fetching' }, null, null],
    ] as const)('%s: waits for the fetch', async (_, body, tone, text) => {
      answers[CLAIM] = { body };
      await mountProfile();
      expect(label()).toBe('Refresh · 1 left');
      await press();

      expect(label()).toBe('Fetching…');
      if (tone) expect(toast[tone]).toHaveBeenCalledExactlyOnceWith(text);
      else expect(toast.success).not.toHaveBeenCalled();
      await tick(20 * SECOND);
      expect(readStatus).toHaveBeenCalledOnce();
    });

    it.each([
      [{ status: 'not_starred' }, 'One step left: star our repo'],
      [{ status: 'blocked', until: iso(NOW + HOUR) }, 'Our robot needs a break 🥱'],
      [{ status: 'used', nextAt: iso(NOW + HOUR) }, 'Easy, tiger 🐯'],
      [{ status: 'not_own' }, 'Checking on a friend? 👀'],
    ])('%o opens "%s"', async (body, title) => {
      answers[CLAIM] = { body };
      await mountProfile();
      await press();

      expect(dialogTitle()).toBe(title);
      expect(theButton().disabled).toBe(false);
      await tick(20 * SECOND);
      expect(readStatus).not.toHaveBeenCalled();
    });

    it.each([
      ['busy', { body: { status: 'busy' } }, 'info', REFRESH_TOASTS.busy],
      ['a removed account', { status: 410 }, 'error', REFRESH_TOASTS.removed],
      ['a failure', { status: 500 }, 'error', REFRESH_TOASTS.checkFailed],
      ['no connection', undefined, 'error', REFRESH_TOASTS.checkFailed],
    ] as const)('%s: says so, and the button is back', async (_, answer, tone, text) => {
      if (answer) answers[CLAIM] = answer;
      await mountProfile();
      await press();

      expect(toast[tone]).toHaveBeenCalledExactlyOnceWith(text);
      expect(theButton().disabled).toBe(false);
      expect(dialogTitle()).toBeNull();
    });

    it('used today: the dialog without asking, whose button signs in with the visitor’s token', async () => {
      answers['GET /api/daily-refresh'] = { body: { available: false, nextAt: iso(NOW + HOUR) } };
      await mountProfile();
      await press();

      expect(calls(CLAIM)).toBe(0);
      expect(dialogTitle()).toBe('Easy, tiger 🐯');
      await press('Use my GitHub token');
      expect(signIn).toHaveBeenCalledExactlyOnceWith(TOKEN_PROVIDER);
    });
  });

  describe('"Start daily updates"', () => {
    beforeEach(() => {
      session.current = OWNER;
      answers['GET /api/daily-updates'] = {
        body: {
          open: true,
          state: 'never',
          until: null,
          manual: { available: true, nextAt: null },
          picks: [],
          newPicksLeftToday: 3,
        },
      };
    });

    it('waits for a fetch that runs already', async () => {
      answers[START] = { body: { status: 'fetching' } };
      await mountProfile();
      await press('Start daily updates');
      expect(label()).toBe('Fetching…');
    });

    it('explains whose profile it is for', async () => {
      answers[START] = { body: { status: 'not_own' } };
      await mountProfile();
      await press('Start daily updates');
      expect(dialogTitle()).toBe('Checking on a friend? 👀');
    });

    it.each([
      ['a removed account', { status: 410 }, REFRESH_TOASTS.removed],
      ['a failure', { status: 500 }, REFRESH_TOASTS.checkFailed],
      ['no connection', undefined, REFRESH_TOASTS.checkFailed],
    ])('%s: says so, and the button is back', async (_, answer, text) => {
      if (answer) answers[START] = answer;
      await mountProfile();
      await press('Start daily updates');
      expect(toast.error).toHaveBeenCalledExactlyOnceWith(text);
      expect(label()).toBe('Start daily updates');
    });
  });

  describe('a dialog', () => {
    beforeEach(() => {
      session.current = SOMEONE;
    });

    it('is counted when it opens and when its button is pressed', async () => {
      await mountProfile();
      await press();
      expect(sendGAEvent).toHaveBeenLastCalledWith('event', 'refresh_dialog_open', { kind: 'otherProfile' });
      await press('Use my GitHub token');
      expect(sendGAEvent).toHaveBeenLastCalledWith('event', 'refresh_dialog_cta', { kind: 'otherProfile' });
      expect(sendGAEvent).toHaveBeenCalledTimes(2);
    });

    it('gives the focus back to the button when it closes', async () => {
      await mountProfile();
      await press();
      expect(document.activeElement).not.toBe(theButton());
      await press('Maybe later');
      await tick(SECOND);
      expect(dialogTitle()).toBeNull();
      expect(document.activeElement).toBe(theButton());
    });
  });

  describe('sign-in', () => {
    it('someone else’s profile: their own token', async () => {
      session.current = SOMEONE;
      await mountProfile();
      await press();
      expect(dialogTitle()).toBe('Checking on a friend? 👀');
      await press('Use my GitHub token');
      expect(signIn).toHaveBeenCalledExactlyOnceWith(TOKEN_PROVIDER);
    });

    it('signed out where GitRanks has no such profile: the light sign-in, with no step after it', async () => {
      session.current = SIGNED_OUT;
      await mountNotFound();
      await press();
      await press('Sign in with GitHub');
      expect(signIn).toHaveBeenCalledExactlyOnceWith(IDENTITY_PROVIDER);
      expect(sessionStorage).toHaveLength(0);
    });
  });
});

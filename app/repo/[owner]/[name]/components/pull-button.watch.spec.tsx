// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { PULL_TOASTS } from '../utils/pull-messages';
import { PullButton } from './pull-button';
import { IDENTITY_PROVIDER, TOKEN_PROVIDER } from '@/lib/auth/auth-providers';

// Radix measures a tooltip's trigger when it opens (on focus, as after a dialog closes); jsdom has no ResizeObserver.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const { session, toast, signIn, sendGAEvent } = vi.hoisted(() => ({
  sendGAEvent: vi.fn(),
  session: { current: { data: null, status: 'loading' } as { data: unknown; status: string } },
  toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
  signIn: vi.fn(),
}));

vi.mock('next-auth/react', () => ({ useSession: () => session.current, signIn }));
vi.mock('@next/third-parties/google', () => ({ sendGAEvent }));
vi.mock('sonner', () => ({ toast }));

const signedIn = (authMode: 'identity' | 'token') => ({
  data: { user: { githubLogin: 'mona', authMode } },
  status: 'authenticated',
});
const SIGNED_OUT = { data: null, status: 'unauthenticated' };
const NOW = Date.parse('2026-11-15T12:00:00Z');
const SECOND = 1_000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const iso = (ms: number) => new Date(ms).toISOString();

const PULL_URL = '/api/repo/acme/fastqueue/pull';
const NOTE = 'repo-pull-note:acme/fastqueue';
const FREE = {
  daily: { available: true, nextAt: null },
  token: { used: 0, limit: 20, nextAt: null },
};
const pullOf = (status: string, id = 'p1', requestedAt = iso(NOW)) => ({ id, status, requestedAt, finishedAt: null });

type Answer = { status?: number; body?: unknown } | 'offline' | 'silent';
/** What a press answers, and what every read of the status answers. */
let pressed: Answer;
let read: Answer;
const reload = vi.fn();
const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
  // The visitor's daily updates are closed to them: the button is Refresh.
  const answer = url === PULL_URL ? (init?.method === 'POST' ? pressed : read) : { status: 404 };
  if (answer === 'silent') {
    return new Promise<Response>(() => {});
  }
  if (answer === 'offline') {
    throw new Error('offline');
  }
  return new Response(JSON.stringify(answer.body ?? {}), { status: answer.status ?? 200 });
});
const reads = () => fetchMock.mock.calls.filter(([url, init]) => url === PULL_URL && init?.method !== 'POST').length;

const theButton = () => document.querySelector('[data-page] button') as HTMLButtonElement;
const label = () => theButton().textContent;
const dialogTitle = () => document.querySelector('[role="dialog"] h2')?.textContent ?? null;
const keptNote = () => JSON.parse(sessionStorage.getItem(NOTE) ?? '{}').note;

describe('waiting for a repository’s fetch', () => {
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
  const mount = async (pull?: Parameters<typeof PullButton>[0]['pull']) => {
    await act(async () => root.render(<PullButton owner="acme" name="fastqueue" pull={pull} />));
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
  /** Mounts, presses with a fetch started, and forgets the reads so far. */
  const start = async () => {
    await mount();
    await press();
    read = { body: { pull: pullOf('running'), allowance: FREE } };
    fetchMock.mockClear();
  };

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'], now: NOW });
    pressed = { body: { status: 'started', pullId: 'p1', nextAt: iso(NOW + 24 * HOUR) } };
    read = { body: { pull: null, allowance: FREE } };
    fetchMock.mockClear();
    reload.mockReset();
    vi.stubGlobal('fetch', fetchMock);
    vi.stubGlobal('location', { ...window.location, reload });
    for (const fn of [toast.success, toast.error, toast.info, signIn, sendGAEvent]) fn.mockReset();
    sessionStorage.clear();
    session.current = signedIn('identity');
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
      await start();
      expect(toast.success).toHaveBeenCalledExactlyOnceWith(PULL_TOASTS.startedDaily);
      expect(label()).toBe('Fetching…');
      expect(theButton().disabled).toBe(true);

      await tick(19 * SECOND);
      expect(reads()).toBe(0);
      const labels: (string | null)[] = [];
      await tick(SECOND);
      labels.push(label());
      for (let i = 0; i < 4; i++) {
        await tick(20 * SECOND);
        labels.push(label());
      }

      expect(reads()).toBe(5);
      expect(labels).toEqual([
        '🚬 Still fetching',
        '👀 👀 👀',
        'Ping! Still not ready…',
        'Fetching…',
        '🚬 Still fetching',
      ]);
    });

    it('says "Checking…" until the answer, with one check at a time', async () => {
      await start();
      read = 'silent';
      await tick(20 * SECOND);
      expect(label()).toBe('Checking…');
      await tick(40 * SECOND);
      expect(reads()).toBe(1);
      expect(label()).toBe('Checking…');
    });

    it.each([
      ['a read that failed', 'offline'],
      ['a refused read', { status: 500 }],
      ['another fetch’s end', { body: { pull: pullOf('done', 'p0'), allowance: FREE } }],
    ] as const)('goes on after %s', async (_, answer) => {
      await start();
      read = answer;
      await tick(20 * SECOND);
      expect(label()).toBe('🚬 Still fetching');
      await tick(20 * SECOND);
      expect(reads()).toBe(2);
      expect(reload).not.toHaveBeenCalled();
    });

    it('reloads with the note once the fetch is done, and asks no more', async () => {
      await start();
      read = { body: { pull: pullOf('done'), allowance: FREE } };
      await tick(20 * SECOND);

      expect(reload).toHaveBeenCalledOnce();
      expect(keptNote()).toBe(PULL_TOASTS.updated);
      expect(label()).toBe('Reloading…');
      expect(theButton().disabled).toBe(true);
      await tick(MINUTE);
      expect(reads()).toBe(1);
      expect(reload).toHaveBeenCalledOnce();
    });

    it('stops when there is no fetch any more, saying nothing', async () => {
      await start();
      read = { body: { pull: null, allowance: FREE } };
      await tick(20 * SECOND);

      expect(label()).toMatch(/^Refresh/);
      expect(toast.error).not.toHaveBeenCalled();
      await tick(MINUTE);
      expect(reads()).toBe(1);
    });

    it('stops with an error when the fetch failed', async () => {
      await start();
      read = { body: { pull: pullOf('failed'), allowance: FREE } };
      await tick(20 * SECOND);

      expect(toast.error).toHaveBeenCalledExactlyOnceWith(PULL_TOASTS.pullFailed);
      expect(label()).toMatch(/^Refresh/);
    });

    it('gives up after 10 min, with no check at that moment', async () => {
      await start();
      await tick(10 * MINUTE - SECOND);
      expect(toast.info).not.toHaveBeenCalled();
      expect(reads()).toBe(29);

      await tick(SECOND);
      expect(toast.info).toHaveBeenCalledExactlyOnceWith(PULL_TOASTS.timedOut);
      expect(toast.error).not.toHaveBeenCalled();
      expect(reads()).toBe(29);
      expect(label()).toMatch(/^Refresh/);
    });

    it('starts from its first label when pressed again after giving up', async () => {
      session.current = signedIn('token');
      await start();
      await tick(10 * MINUTE);
      await press();
      expect(label()).toBe('Fetching…');
    });

    it('asks nothing after the button is gone', async () => {
      await start();
      await tick(5 * SECOND);
      act(() => root.unmount());
      await tick(MINUTE);
      expect(reads()).toBe(0);
      root = createRoot(container);
    });
  });

  describe('already running when the page was drawn', () => {
    it('counts from when the fetch was asked for, and its end leaves no note', async () => {
      const running = pullOf('running', 'p9', iso(NOW - 5 * MINUTE - 13 * SECOND));
      read = { body: { pull: running, allowance: FREE } };
      await mount(running);
      expect(label()).toBe('Fetching…');
      expect(reads()).toBe(1);

      await tick(6 * SECOND);
      expect(reads()).toBe(1);
      read = { body: { pull: pullOf('done', 'p9'), allowance: FREE } };
      await tick(SECOND);
      expect(reads()).toBe(2);
      expect(reload).toHaveBeenCalledOnce();
      expect(keptNote()).toBeUndefined();
    });

    it('waits for one the page does not know of, once its status is read', async () => {
      read = { body: { pull: pullOf('running', 'p9', iso(NOW - 10 * SECOND)), allowance: FREE } };
      await mount();
      expect(label()).toBe('Fetching…');
      await tick(10 * SECOND);
      expect(reads()).toBe(2);
    });

    it('goes on when another fetch than the one it waits for ended', async () => {
      read = { body: { pull: pullOf('running', 'p9'), allowance: FREE } };
      await mount();
      read = { body: { pull: pullOf('done', 'p8'), allowance: FREE } };
      await tick(20 * SECOND);
      expect(reload).not.toHaveBeenCalled();
      expect(label()).toBe('🚬 Still fetching');
    });

    it('waits for none asked for 10 min ago or more', async () => {
      const old = pullOf('running', 'p9', iso(NOW - 10 * MINUTE));
      read = { body: { pull: old, allowance: FREE } };
      await mount(old);
      expect(label()).toMatch(/^Refresh/);
      await tick(MINUTE);
      expect(reads()).toBe(1);
    });

    it('signed out: waits for none, and asks once about one past the wait', async () => {
      session.current = SIGNED_OUT;
      await mount(pullOf('running'));
      expect(label()).toBe('Refresh');
      expect(reads()).toBe(0);

      await mount(pullOf('running', 'p1', iso(NOW - 11 * MINUTE)));
      await tick(MINUTE);
      expect(reads()).toBe(1);
      expect(label()).toBe('Refresh');
    });
  });

  describe('a press', () => {
    it.each([
      ['identity', PULL_TOASTS.startedDaily],
      ['token', PULL_TOASTS.started],
    ] as const)('started, signed in with %s', async (mode, text) => {
      session.current = signedIn(mode);
      await mount();
      await press();
      expect(toast.success).toHaveBeenCalledExactlyOnceWith(text);
      expect(label()).toBe('Fetching…');
    });

    it('running already: waits, saying nothing', async () => {
      pressed = { body: { status: 'running' } };
      await mount();
      await press();
      expect(toast.success).not.toHaveBeenCalled();
      expect(label()).toBe('Fetching…');
    });

    it('running already, after a fetch of their own: any fetch’s end reloads, without a note', async () => {
      session.current = signedIn('token');
      await mount();
      await press();
      await tick(10 * MINUTE);
      pressed = { body: { status: 'running' } };
      await press();
      read = { body: { pull: pullOf('done', 'p2'), allowance: FREE } };
      await tick(20 * SECOND);
      expect(reload).toHaveBeenCalledOnce();
      expect(keptNote()).toBeUndefined();
    });

    it('started: today’s fetch is used from then on, though the status can’t be read', async () => {
      await mount();
      expect(label()).toBe('Refresh · 1 left');
      read = 'offline';
      await press();
      await tick(10 * MINUTE);
      expect(label()).toBe('Refresh');
      await press();
      expect(dialogTitle()).toBe('Easy, tiger 🐯');
    });

    it('refreshed at once: reloads with the note', async () => {
      pressed = { body: { status: 'refreshed', stars: 5, historyUntil: iso(NOW + HOUR) } };
      await mount();
      await press();
      expect(reload).toHaveBeenCalledOnce();
      expect(keptNote()).toBe(`${PULL_TOASTS.updated} The full star history is read again in 1 h.`);
      expect(label()).toBe('Reloading…');
    });

    it.each([
      [{ status: 'not_starred' }, 'This fetch costs 1 star ⭐'],
      [{ status: 'blocked', until: iso(NOW + HOUR) }, 'Our robot needs a break 🥱'],
      [{ status: 'used', nextAt: iso(NOW + HOUR) }, 'Easy, tiger 🐯'],
    ])('%o opens "%s"', async (body, title) => {
      pressed = { body };
      await mount();
      await press();
      expect(dialogTitle()).toBe(title);
      expect(theButton().disabled).toBe(false);
    });

    it.each([
      [{ status: 'not_eligible' }, PULL_TOASTS.notEligible],
      [{ status: 'up_to_date' }, PULL_TOASTS.upToDate],
      [
        { status: 'not_ready', until: iso(NOW + HOUR) },
        'The star history was fetched lately. The next fetch opens in 1 h.',
      ],
      [{ status: 'busy' }, PULL_TOASTS.busy],
      [{ status: 'quota', nextAt: iso(NOW + HOUR) }, 'You used all your fetches of today. The next one is in 1 h.'],
    ])('%o says "%s"', async (body, text) => {
      pressed = { body };
      await mount();
      await press();
      expect(toast.info).toHaveBeenCalledExactlyOnceWith(text);
      expect(theButton().disabled).toBe(false);
      expect(dialogTitle()).toBeNull();
    });

    it.each([
      ['400', { status: 400 }, PULL_TOASTS.invalid],
      ['403', { status: 403 }, PULL_TOASTS.refused],
      ['500', { status: 500 }, PULL_TOASTS.failed],
      ['no connection', 'offline', PULL_TOASTS.failed],
    ] as const)('refused with %s', async (_, answer, text) => {
      pressed = answer;
      await mount();
      await press();
      expect(toast.error).toHaveBeenCalledExactlyOnceWith(text);
      expect(theButton().disabled).toBe(false);
    });

    it('refused with 401: today’s sign-in', async () => {
      pressed = { status: 401 };
      await mount();
      await press();
      expect(dialogTitle()).toBe('Hi, I’m Vitalii 👋');
      expect(sendGAEvent).toHaveBeenLastCalledWith('event', 'repo_pull_dialog_open', { kind: 'signIn' });
      await press('Sign in with GitHub');
      expect(sendGAEvent).toHaveBeenLastCalledWith('event', 'repo_pull_dialog_cta', { kind: 'signIn' });
      expect(signIn).toHaveBeenCalledExactlyOnceWith(IDENTITY_PROVIDER, {
        redirectTo: expect.stringContaining('signed-in='),
      });
    });

    it('refused with 401, signed in with their token: the token sign-in, never the light one', async () => {
      session.current = signedIn('token');
      pressed = { status: 401 };
      await mount();
      await press();
      expect(dialogTitle()).toBeNull();
      expect(theButton().disabled).toBe(false);
      expect(toast.error).toHaveBeenCalledOnce();
      const [message, options] = toast.error.mock.calls[0];
      expect(message).toBe('Your GitHub sign-in expired. Sign in again to refresh.');
      expect(options.action.label).toBe('Sign in');
      options.action.onClick();
      expect(signIn).toHaveBeenCalledExactlyOnceWith(TOKEN_PROVIDER, {
        redirectTo: expect.stringContaining('signed-in='),
      });
      // The press is kept for the page the sign-in comes back to.
      expect(JSON.parse(sessionStorage.getItem('daily-updates-deal') ?? '{}').page).toBe('repo:acme/fastqueue');
    });

    it('gives the focus back to the button when a dialog closes', async () => {
      pressed = { body: { status: 'used', nextAt: iso(NOW + HOUR) } };
      await mount();
      await press();
      await press('I’ll wait');
      await tick(SECOND);
      expect(dialogTitle()).toBeNull();
      expect(document.activeElement).toBe(theButton());
    });

    it('the token sign-in ended: the window; “Maybe later” only closes it and the fetches left stay', async () => {
      session.current = signedIn('token');
      pressed = { status: 409, body: { signInExpired: true } };
      await mount();
      expect(label()).toBe('Refresh · 20 left');
      await press();
      expect(dialogTitle()).toBe('Sign in again');
      expect(document.querySelector('[role="dialog"]')?.textContent).toContain(
        'Your GitHub sign-in expired. Sign in again to refresh.',
      );
      await press('Maybe later');
      await tick(SECOND);
      expect(dialogTitle()).toBeNull();
      expect(signIn).not.toHaveBeenCalled();
      expect(document.activeElement).toBe(theButton());
      expect(label()).toBe('Refresh · 20 left');
      expect(theButton().disabled).toBe(false);

      await press();
      await press('Sign in again');
      expect(signIn).toHaveBeenCalledExactlyOnceWith(TOKEN_PROVIDER, {
        redirectTo: expect.stringContaining('signed-in='),
      });
      // The page the sign-in comes back to refreshes by itself.
      expect(JSON.parse(sessionStorage.getItem('daily-updates-deal') ?? '{}').page).toBe('repo:acme/fastqueue');
    });

    it('used today: the dialog without asking, whose button signs in with the visitor’s token', async () => {
      read = {
        body: { pull: null, allowance: { ...FREE, daily: { available: false, nextAt: iso(NOW + HOUR) } } },
      };
      await mount();
      await press();
      expect(fetchMock.mock.calls.some(([, init]) => init?.method === 'POST')).toBe(false);
      expect(dialogTitle()).toBe('Easy, tiger 🐯');
      await press('Use my GitHub token');
      expect(signIn).toHaveBeenCalledExactlyOnceWith(TOKEN_PROVIDER);
    });
  });
});

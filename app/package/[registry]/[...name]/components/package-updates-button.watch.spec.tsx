// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { PACKAGE_REFRESH_TOASTS } from '../utils/package-refresh-messages';
import { PackageUpdatesButton } from './package-updates-button';
import { REFRESH_TOASTS } from '@/components/shared/refresh/refresh-messages';
import { TOKEN_PROVIDER } from '@/lib/auth/auth-providers';
import type { DailyUpdatesViewer } from '@/lib/daily-updates/daily-updates.types';
import { DailyUpdateReason } from '@/types/generated/graphql';

// Radix measures a tooltip's trigger when it opens (on focus, as after a dialog closes); jsdom has no ResizeObserver.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const { session, toast, signIn, sendGAEvent } = vi.hoisted(() => ({
  signIn: vi.fn(),
  sendGAEvent: vi.fn(),
  session: { current: { data: null, status: 'loading' } as { data: unknown; status: string } },
  toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
}));

vi.mock('next-auth/react', () => ({ useSession: () => session.current, signIn }));
vi.mock('@next/third-parties/google', () => ({ sendGAEvent }));
vi.mock('sonner', () => ({ toast }));

const SIGNED_OUT = { data: null, status: 'unauthenticated' };
const SIGNED_IN = { data: { user: { githubLogin: 'mona', authMode: 'identity' } }, status: 'authenticated' };
const NOW = Date.parse('2026-11-17T12:00:00Z');
const SECOND = 1_000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const iso = (ms: number) => new Date(ms).toISOString();

const REFRESH_URL = '/api/packages/npm/left-pad/refresh';
const NOTE = 'repo-pull-note:package:npm/left-pad';
const RUNNING = { running: true, lastUpdatedAt: null, dependentsChecked: true };
const ENDED = { running: false, lastUpdatedAt: null, dependentsChecked: true };
const VIEWER: DailyUpdatesViewer = {
  open: true,
  state: 'on',
  until: iso(NOW + 7 * 24 * HOUR),
  manual: { available: true, nextAt: null },
  picks: [],
  newPicksLeftToday: 3,
};

type Answer = { status?: number; body?: unknown } | 'offline';
/** What a press answers, and what every read of the status answers. */
let pressed: Answer;
let read: Answer;
const reload = vi.fn();
const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
  const answer: Answer =
    url === REFRESH_URL
      ? init?.method === 'POST'
        ? pressed
        : read
      : url === '/api/daily-updates'
        ? { body: VIEWER }
        : { body: { status: 'picked', picks: [], newPicksLeftToday: 2, refresh: 'started' } };
  if (answer === 'offline') {
    throw new Error('offline');
  }
  return new Response(JSON.stringify(answer.body ?? {}), { status: answer.status ?? 200 });
});
const reads = () => fetchMock.mock.calls.filter(([url, init]) => url === REFRESH_URL && init?.method !== 'POST').length;

const theButton = () => document.querySelector('[data-page] button') as HTMLButtonElement;
const label = () => theButton().textContent;
const dialogTitle = () => document.querySelector('[role="dialog"] h2')?.textContent ?? null;
const keptNote = () => JSON.parse(sessionStorage.getItem(NOTE) ?? '{}').note;

describe('waiting for a package’s refresh', () => {
  let container: HTMLDivElement;
  let root: Root;

  const settle = () => act(async () => {});
  const tick = async (ms: number) => {
    await act(async () => vi.advanceTimersByTime(ms));
    await settle();
  };
  const mount = async (props: Partial<Parameters<typeof PackageUpdatesButton>[0]> = {}) => {
    await act(async () =>
      root.render(
        <PackageUpdatesButton
          registry="npm"
          name="left-pad"
          dailyUpdates={{ reasons: [DailyUpdateReason.Badge], nextUpdateAt: null, lastUpdatedAt: null }}
          {...props}
        />,
      ),
    );
    await settle();
    await settle();
  };
  const press = async (name: string) => {
    const element = [...document.querySelectorAll<HTMLElement>('button, a')].find(
      ({ textContent }) => textContent?.trim() === name,
    );
    expect(element, name).toBeDefined();
    await act(async () => element?.click());
    await settle();
  };
  const refreshNow = async () => {
    await mount();
    await press('Updates daily');
    await press('Refresh now');
  };

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'], now: NOW });
    pressed = { body: { status: 'started', nextAt: iso(NOW + 24 * HOUR) } };
    read = { body: RUNNING };
    fetchMock.mockClear();
    reload.mockReset();
    vi.stubGlobal('fetch', fetchMock);
    vi.stubGlobal('location', { ...window.location, reload });
    for (const fn of [...Object.values(toast), signIn, sendGAEvent]) fn.mockReset();
    sessionStorage.clear();
    session.current = SIGNED_IN;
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
    it('asks every 10 s with one label, and gives up at 10 min without a last check', async () => {
      await refreshNow();
      expect(toast.success).toHaveBeenCalledExactlyOnceWith(PACKAGE_REFRESH_TOASTS.started);
      expect(theButton().disabled).toBe(true);
      for (let i = 1; i < 60; i++) {
        await tick(10 * SECOND);
        expect(reads()).toBe(i);
        expect(label()).toBe('Refreshing…');
      }
      expect(toast.info).not.toHaveBeenCalled();

      await tick(10 * SECOND);
      expect(toast.info).toHaveBeenCalledExactlyOnceWith(PACKAGE_REFRESH_TOASTS.timedOut);
      expect(reads()).toBe(59);
      expect(label()).toBe('Updates daily');
    });

    it.each([
      ['failed', 'offline'],
      ['was refused', { status: 500 }],
    ] as const)('goes on after a read that %s', async (_, answer) => {
      await refreshNow();
      read = answer;
      await tick(10 * SECOND);
      await tick(10 * SECOND);
      expect(reads()).toBe(2);
      expect(label()).toBe('Refreshing…');
    });

    it('reloads with the note once it landed, and asks no more', async () => {
      await refreshNow();
      read = { body: { ...ENDED, lastUpdatedAt: iso(NOW + SECOND) } };
      await tick(10 * SECOND);
      expect(reload).toHaveBeenCalledOnce();
      expect(keptNote()).toBe(PACKAGE_REFRESH_TOASTS.refreshed);
      expect(label()).toBe('Reloading…');
      await tick(MINUTE);
      expect(reads()).toBe(1);
    });

    it('reloads without a note when it ended with no update', async () => {
      await refreshNow();
      read = { body: ENDED };
      await tick(10 * SECOND);
      expect(reload).toHaveBeenCalledOnce();
      expect(keptNote()).toBeUndefined();
    });
  });

  describe('already running when the page was drawn', () => {
    it('stops quietly when it ended with no update', async () => {
      session.current = SIGNED_OUT;
      read = { body: ENDED };
      await mount({ refreshRunning: true });
      expect(label()).toBe('Refreshing…');
      await tick(10 * SECOND);
      expect(reload).not.toHaveBeenCalled();
      expect(label()).toBe('Updates daily');
    });

    it('becomes the visitor’s own, at the quick pace, once their pick starts one', async () => {
      sessionStorage.setItem('daily-updates-deal', JSON.stringify({ page: 'package:npm/left-pad', at: NOW }));
      vi.stubGlobal('location', {
        ...window.location,
        href: `https://gitranks.com/package/npm/left-pad?signed-in=${NOW}`,
      });
      await mount({ refreshRunning: true, dailyUpdates: null });
      for (let i = 1; i <= 4; i++) {
        await tick(10 * SECOND);
        expect(reads()).toBe(i);
      }
      read = { body: ENDED };
      await tick(10 * SECOND);
      expect(reload).toHaveBeenCalledOnce();
    });
  });

  describe('"Refresh now"', () => {
    it('running already: waits, saying nothing', async () => {
      pressed = { body: { status: 'running' } };
      await refreshNow();
      expect(toast.success).not.toHaveBeenCalled();
      expect(label()).toBe('Refreshing…');
    });

    it.each([
      ['queued', { body: { status: 'queued', nextAt: iso(NOW) } }, 'success', PACKAGE_REFRESH_TOASTS.queued],
      ['up to date', { body: { status: 'up_to_date' } }, 'info', PACKAGE_REFRESH_TOASTS.upToDate],
      [
        'used today',
        { body: { status: 'used', nextAt: iso(NOW + HOUR) } },
        'info',
        'Today’s refresh of a package is used. The next one is in 1 h.',
      ],
      ['busy', { body: { status: 'busy' } }, 'info', REFRESH_TOASTS.busy],
      ['unknown', { body: { status: 'unknown' } }, 'info', PACKAGE_REFRESH_TOASTS.unknown],
      ['404', { status: 404 }, 'info', PACKAGE_REFRESH_TOASTS.unknown],
      ['410', { status: 410 }, 'error', REFRESH_TOASTS.removed],
      ['500', { status: 500 }, 'error', REFRESH_TOASTS.checkFailed],
      ['no connection', 'offline', 'error', REFRESH_TOASTS.checkFailed],
    ] as const)('%s: says so, and the button is back', async (_, answer, tone, text) => {
      pressed = answer;
      await refreshNow();
      expect(toast[tone]).toHaveBeenCalledExactlyOnceWith(text);
      expect(dialogTitle()).toBeNull();
      expect(label()).toBe('Updates daily');
      expect(theButton().disabled).toBe(false);
    });

    it.each([
      ['no star', { body: { status: 'not_starred' } }, 'One step left: star our repo'],
      ['blocked', { body: { status: 'blocked', until: iso(NOW + HOUR) } }, 'Our robot needs a break 🥱'],
      ['401', { status: 401 }, 'Hi, I’m Vitalii 👋'],
    ])('%s: opens "%s"', async (_, answer, title) => {
      pressed = answer;
      await refreshNow();
      expect(dialogTitle()).toBe(title);
    });

    it('401, signed in with their token: the token sign-in, never the deal', async () => {
      session.current = { data: { user: { githubLogin: 'mona', authMode: 'token' } }, status: 'authenticated' };
      pressed = { status: 401 };
      await refreshNow();
      expect(dialogTitle()).toBeNull();
      expect(label()).toBe('Updates daily');
      expect(toast.error).toHaveBeenCalledOnce();
      const [message, options] = toast.error.mock.calls[0];
      expect(message).toBe(REFRESH_TOASTS.signInAgain);
      options.action.onClick();
      expect(signIn).toHaveBeenCalledExactlyOnceWith(TOKEN_PROVIDER);
    });

    it('counts the deal when it opens and when its button is pressed', async () => {
      session.current = SIGNED_OUT;
      await mount({ dailyUpdates: null });
      await press('Refresh');
      expect(sendGAEvent).toHaveBeenLastCalledWith('event', 'package_updates_dialog_open', { kind: 'deal' });
      await press('Sign in with GitHub');
      expect(sendGAEvent).toHaveBeenLastCalledWith('event', 'package_updates_dialog_cta', { kind: 'deal' });
    });

    it('gives the focus back to the button when a dialog closes', async () => {
      await mount();
      await press('Updates daily');
      await press('Close');
      await tick(SECOND);
      expect(dialogTitle()).toBeNull();
      expect(document.activeElement).toBe(theButton());
    });

    it('"I starred it" asks again', async () => {
      pressed = { body: { status: 'not_starred' } };
      await refreshNow();
      pressed = { body: { status: 'started', nextAt: iso(NOW + 24 * HOUR) } };
      await press('I starred it');
      expect(label()).toBe('Refreshing…');
    });
  });
});

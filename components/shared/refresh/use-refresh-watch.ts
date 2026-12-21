'use client';

import { useCallback, useEffect, useEffectEvent, useReducer, useRef } from 'react';

const TICK = 1_000;
/** Between two checks. */
export const CHECK_INTERVAL = 20_000;
/** How long after its start a fetch is waited for. */
export const WATCH_TIMEOUT = 10 * 60 * 1_000;

const LABELS = ['Fetching…', '🚬 Still fetching', '👀 👀 👀', 'Ping! Still not ready…'];

/** What a check found: the fetch still runs, there is nothing to wait for any more, or it is done. */
export type RefreshCheck = 'continue' | 'stop' | 'reload';

type WatchState = {
  /** Since the fetch began, counted in ticks; `null` while none is waited for. */
  elapsed: number | null;
  /** The page is about to reload: the count stands still. */
  reloading: boolean;
  /** Checks that found the fetch still running: each one moves to the next label. */
  attempt: number;
  label: string;
};

type WatchAction =
  | { type: 'start'; elapsed: number }
  | { type: 'join'; elapsed: number }
  | { type: 'relabel' | 'tick' | 'check' | 'stillRunning' | 'reload' | 'leave' | 'stop' };

const IDLE: WatchState = { elapsed: null, reloading: false, attempt: 0, label: LABELS[0] };

function watchReducer(state: WatchState, action: WatchAction): WatchState {
  switch (action.type) {
    case 'start':
      return { ...state, elapsed: action.elapsed, reloading: false };
    case 'join':
      return state.elapsed === null ? { ...state, elapsed: action.elapsed, reloading: false } : state;
    case 'relabel':
      return { ...state, attempt: 0, label: LABELS[0] };
    case 'tick':
      return state.elapsed === null ? state : { ...state, elapsed: state.elapsed + TICK };
    case 'check':
      return { ...state, label: 'Checking…' };
    case 'stillRunning': {
      const attempt = state.attempt + 1;
      return { ...state, attempt, label: LABELS[attempt % LABELS.length] };
    }
    case 'reload':
      return { ...state, reloading: true, label: 'Reloading…' };
    case 'leave':
      return state.reloading ? { ...state, reloading: false } : state;
    case 'stop':
      return { ...state, elapsed: null, reloading: false };
  }
}

type RefreshWatchOptions = {
  /** Asks once how the fetch does. One that throws changes nothing: the next check asks again. */
  check: () => Promise<RefreshCheck>;
  /** The fetch is done: reloads the page. */
  onReload: () => void;
  onTimeout: () => void;
  /** Asks again although the check before has not answered yet; otherwise one check runs at a time. */
  overlap?: boolean;
  /** Asks a last time at the moment it gives up. */
  checkAtTimeout?: boolean;
};

export type RefreshWatch = {
  /** Since the fetch began; `null` while none is waited for. */
  elapsed: number | null;
  /** What the button says while it waits. */
  label: string;
  /** Waits for a fetch that began `elapsed` ms ago, whatever was waited for before. */
  start: (elapsed: number) => void;
  /** The same, unless one is waited for already. */
  join: (elapsed: number) => void;
  /** Back to the first label. */
  relabel: () => void;
  stop: () => void;
};

/**
 * The wait for a fetch that runs elsewhere: it counts by the second, asks every 20 s how the fetch does, says so in its
 * label, and gives up 10 min after the fetch began.
 */
export function useRefreshWatch({
  check,
  onReload,
  onTimeout,
  overlap = false,
  checkAtTimeout = false,
}: RefreshWatchOptions): RefreshWatch {
  const [{ elapsed, reloading, label }, dispatch] = useReducer(watchReducer, IDLE);
  const inFlight = useRef(false);

  const runCheck = useEffectEvent(async () => {
    if (inFlight.current && !overlap) {
      return;
    }
    inFlight.current = true;
    dispatch({ type: 'check' });

    let found: RefreshCheck;
    try {
      found = await check();
    } catch {
      // No answer is no news: the label stays, and the next check asks again.
      return;
    } finally {
      inFlight.current = false;
    }

    dispatch({ type: found === 'continue' ? 'stillRunning' : found });
    if (found === 'reload') {
      onReload();
    }
  });

  /** What the count reaching `at` leads to: a check when one is due, and giving up when it is over. */
  const onCount = useEffectEvent((at: number, over: boolean) => {
    const seconds = Math.floor(at / 1_000);
    if (seconds > 0 && seconds % (CHECK_INTERVAL / 1_000) === 0 && (!over || checkAtTimeout)) {
      void runCheck();
    }
    if (over) {
      onTimeout();
      dispatch({ type: 'stop' });
    }
  });

  useEffect(() => {
    if (elapsed === null || reloading) {
      return;
    }

    const over = elapsed >= WATCH_TIMEOUT;
    onCount(elapsed, over);
    if (over) {
      return;
    }

    const timer = setTimeout(() => dispatch({ type: 'tick' }), TICK);
    return () => clearTimeout(timer);
  }, [elapsed, reloading]);

  // The router keeps a page the visitor left, state and all. Back on one whose reload never came (the request before it
  // failed), the count goes on, and the next check asks again.
  useEffect(() => () => dispatch({ type: 'leave' }), []);

  return {
    elapsed,
    label,
    start: useCallback((from: number) => dispatch({ type: 'start', elapsed: from }), []),
    join: useCallback((from: number) => dispatch({ type: 'join', elapsed: from }), []),
    relabel: useCallback(() => dispatch({ type: 'relabel' }), []),
    stop: useCallback(() => dispatch({ type: 'stop' }), []),
  };
}

import { activitySignatureOf, isRunning } from './activity-format';
import { anyActive, isSettled, runsOf } from '@/lib/workspace/agent/agent-runs';
import type { ContributeChangesRead } from '@/lib/workspace/contribute.types';
import type { ContributeActionResult } from '@/lib/workspace/errors';
import type { ContributeActivityFieldsFragment } from '@/lib/workspace/graphql/activity.generated';
import type { ContributeChangeArea } from '@/types/generated/graphql';

/**
 * The workspace's one poll: a cheap read of what moved for the user since the version the page holds
 * (`contributeChanges`). Nothing moved, nothing happens; something did, only the parts it touches are read again.
 */

/** While a long read runs: soon, then every 10 s. */
export const CHANGES_FAST_MS = [5_000, 10_000] as const;
/** Otherwise every 30 s while the user is around, every minute once they have been idle a while. */
export const CHANGES_POLL_MS = 30_000;
export const CHANGES_IDLE_POLL_MS = 60_000;
/** No pointer, key or scroll for this long: the user is idle. */
export const CHANGES_IDLE_AFTER_MS = 3 * 60_000;
/** Failed reads back off, doubling, up to this. */
export const CHANGES_BACKOFF_MAX_MS = 5 * 60_000;
/** A focus this soon after a read reads nothing more. */
export const CHANGES_FOCUS_GAP_MS = 5_000;
/** While everything only waits (the shared queue, a pause), the bar is read again this often. */
export const ACTIVITY_WAITING_READ_MS = 5 * 60_000;
/** While a settled agent run is listed (ready, done, stopped), the runs are read again this often: it leaves after 10 min. */
export const ACTIVITY_RUNS_READ_MS = 60_000;

/** What the user did that counts as being around. */
export const CHANGES_ACTIVITY_EVENTS = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'scroll'];

/**
 * One read's outcome: read, failed (tried again, backing off), late (no answer within `CHANGES_READ_LIMIT_MS`: tried
 * again at the pace), or stop for good (signed out, hidden).
 */
export type ChangesTick = 'ok' | 'failed' | 'late' | 'stop';

/** Fast while a long read runs or a page waits on one; normal otherwise. */
export type ChangesCadence = 'fast' | 'normal';

/** What the reads need of the page: whether it is shown, and the events that say the user is around. */
export type PollEnvironment = {
  document: Pick<Document, 'visibilityState' | 'addEventListener' | 'removeEventListener'>;
  window: Pick<Window, 'addEventListener' | 'removeEventListener'>;
  now?: () => number;
};

export type ChangesPolling = {
  /** Read now (the user started something long, or the cadence turned fast), then go on at the cadence. */
  readNow: () => void;
  stop: () => void;
};

/** The wait before the next read. */
export function changesDelayOf({
  cadence,
  fastReads,
  idle,
  failures,
}: {
  cadence: ChangesCadence;
  /** Reads since the cadence turned fast. */
  fastReads: number;
  idle: boolean;
  failures: number;
}): number {
  const base =
    cadence === 'fast'
      ? (CHANGES_FAST_MS[fastReads] ?? CHANGES_FAST_MS[CHANGES_FAST_MS.length - 1])
      : idle
        ? CHANGES_IDLE_POLL_MS
        : CHANGES_POLL_MS;
  return failures ? Math.min(base * 2 ** failures, CHANGES_BACKOFF_MAX_MS) : base;
}

/**
 * Calls `tick` at `cadence()`'s pace while the tab is shown: never while it is hidden, once right when it is shown
 * again or the window gets the focus, a minute apart once the user is idle (back at their next move). One read at a
 * time; a failed one backs off, `'stop'` ends the reads.
 */
export function startChangesPolling(
  tick: () => Promise<ChangesTick>,
  cadence: () => ChangesCadence,
  env: PollEnvironment,
): ChangesPolling {
  const now = env.now ?? Date.now;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let stopped = false;
  let reading = false;
  let again = false;
  let hidden = false;
  let failures = 0;
  let fastReads = 0;
  let wasFast = cadence() === 'fast';
  let lastActive = now();
  let lastRead = now();

  const idle = () => now() - lastActive >= CHANGES_IDLE_AFTER_MS;
  const delay = () => {
    const pace = cadence();
    if (pace === 'fast' && !wasFast) fastReads = 0;
    wasFast = pace === 'fast';
    return changesDelayOf({ cadence: pace, fastReads, idle: idle(), failures });
  };
  const schedule = (ms: number) => {
    clearTimeout(timer);
    timer = setTimeout(read, Math.max(0, ms));
  };
  const read = async () => {
    timer = undefined;
    if (stopped) return;
    if (env.document.visibilityState !== 'visible') {
      hidden = true;
      again = false;
      return;
    }
    if (reading) {
      again = true;
      return;
    }
    reading = true;
    lastRead = now();
    let outcome: ChangesTick;
    try {
      outcome = await tick();
    } catch {
      outcome = 'failed';
    } finally {
      reading = false;
    }
    if (stopped) return;
    if (outcome === 'stop') {
      stop();
      return;
    }
    // A read past its limit has waited long enough: the next goes at the pace, not backed off.
    failures = outcome === 'failed' ? failures + 1 : 0;
    if (cadence() === 'fast') fastReads += 1;
    if (hidden) {
      // Shown again, it reads once: not once more for a read asked while this one ran.
      again = false;
      return;
    }
    if (again) {
      again = false;
      schedule(0);
      return;
    }
    schedule(delay());
  };
  const readSoon = () => {
    if (stopped || hidden) return;
    if (reading) {
      again = true;
      return;
    }
    schedule(0);
  };
  const onVisibility = () => {
    if (stopped) return;
    if (env.document.visibilityState === 'visible') {
      if (!hidden) return;
      // Coming back to the tab is a move of the user's.
      hidden = false;
      lastActive = now();
      readSoon();
    } else {
      hidden = true;
      clearTimeout(timer);
      timer = undefined;
    }
  };
  const onFocus = () => {
    lastActive = now();
    if (now() - lastRead >= CHANGES_FOCUS_GAP_MS) readSoon();
  };
  const onActive = () => {
    const wasIdle = idle();
    lastActive = now();
    // Back from idle: the next read comes at the normal pace after the last one, not a minute.
    if (wasIdle && !stopped && !hidden && !reading) schedule(lastRead + delay() - now());
  };
  function stop() {
    stopped = true;
    clearTimeout(timer);
    env.document.removeEventListener('visibilitychange', onVisibility);
    env.window.removeEventListener('focus', onFocus);
    for (const name of CHANGES_ACTIVITY_EVENTS) env.window.removeEventListener(name, onActive);
  }

  env.document.addEventListener('visibilitychange', onVisibility);
  env.window.addEventListener('focus', onFocus);
  for (const name of CHANGES_ACTIVITY_EVENTS) env.window.addEventListener(name, onActive, { passive: true });
  if (env.document.visibilityState === 'visible') schedule(delay());
  else hidden = true;
  return {
    readNow: () => {
      fastReads = 0;
      failures = 0;
      readSoon();
    },
    stop,
  };
}

/** A version's parts (`<personal>.<pool>`); null for one no read answered. */
function partsOf(version: string | null | undefined): [number, number] | null {
  const match = /^(\d+)\.(\d+)$/.exec(version ?? '');
  return match ? [Number(match[1]), Number(match[2])] : null;
}

/**
 * Whether a page read's version should replace the one held: not when it is older in both parts (a read that began
 * before the last poll), so the poll that follows it names nothing twice. A reset (the data deleted) is caught by the
 * next poll, which names every area.
 */
export function takesVersion(read: string | null | undefined, held: string | null): boolean {
  const next = partsOf(read);
  if (!next) return false;
  const current = partsOf(held);
  if (!current) return true;
  return !(next[0] <= current[0] && next[1] <= current[1]);
}

/** Whether `path` is `prefix` or a page under it. */
const under = (path: string, prefix: string) => path === prefix || path.startsWith(`${prefix}/`);

/** The areas that make each page read itself again; `ISSUES` never does (the cards ask about themselves). */
const REFRESHED_BY: [test: (path: string) => boolean, areas: ContributeChangeArea[]][] = [
  // The Contribute tab: its numbers, its runs, its list, the limit's state and the messages about fair use.
  [(path) => path === '/contribute', ['ATTEMPTS', 'FEED', 'SET', 'SETTINGS', 'FAIR_USE']],
  [(path) => under(path, '/my/pull-requests'), ['ATTEMPTS']],
  // Not the Start page: it asks about its issue itself, on `ATTEMPTS` (a page read would read GitHub again).
  [(path) => under(path, '/my/agent'), ['ATTEMPTS', 'SETTINGS']],
  [(path) => under(path, '/my/settings'), ['SET', 'SETTINGS']],
];

/** Whether the page at `pathname` reads itself again for these changes. */
export function refreshesFor(pathname: string, changed: readonly ContributeChangeArea[]): boolean {
  const path = pathname.replace(/\/+$/, '') || '/';
  const areas = REFRESHED_BY.find(([test]) => test(path))?.[1] ?? [];
  return changed.some((area) => areas.includes(area));
}

/**
 * Whether a tick reads the bar too: something runs or may have started, a wait is due its slow look (unsettled agent
 * runs included: the API names their every move), or a settled run is due its minute's look (it leaves the list).
 */
export function readsActivity({
  activity,
  running,
  waitingReadDue,
  runsReadDue,
}: {
  activity: ContributeActivityFieldsFragment | null;
  /** The last poll's flag, or the user just started something. */
  running: boolean;
  waitingReadDue: boolean;
  runsReadDue: boolean;
}): boolean {
  if (running) return true;
  const runs = runsOf(activity);
  if (runsReadDue && runs.some(isSettled)) return true;
  return (!!activity?.items.length || runs.length > 0) && waitingReadDue;
}

/** What the poll holds between reads. */
export type HeldChanges = {
  version: string | null;
  activity: ContributeActivityFieldsFragment | null;
  /** The work in progress as `activitySignatureOf` sums it: a move of it reads the page again. */
  signature: string;
  /** A long read may run: the poll goes fast and reads the bar. */
  running: boolean;
  activityReadAt: number;
};

/** A long read runs, or an agent works on a run: the poll goes fast. */
export const runningOf = (activity: ContributeActivityFieldsFragment | null) =>
  !!activity?.items.some(isRunning) || anyActive(runsOf(activity));

/** What the poll holds at first, from the page's read. */
export const heldOf = (
  version: string | null,
  activity: ContributeActivityFieldsFragment | null,
  now: number,
): HeldChanges => ({
  version,
  activity,
  signature: activitySignatureOf(activity),
  running: runningOf(activity),
  activityReadAt: now,
});

/**
 * One read taken: the version and the flag it answered, the work in progress when it was read too, and whether the
 * page at `pathname` shows what moved (`changed`) or the work moved on (`moved`: a repo read, an item ended).
 */
export function afterChangesRead(
  held: HeldChanges,
  read: ContributeChangesRead,
  pathname: string,
  now: number,
): { held: HeldChanges; moved: boolean; changed: boolean; tookActivity: boolean } {
  const { changes, activity } = read;
  let next: HeldChanges = { ...held, version: changes.version, running: changes.activity };
  let moved = false;
  // A read that began before the page was read again (a stop, a start) answers older work: the page's stays.
  const tookActivity = activity !== undefined && !(activity && held.activity && activity.readAt < held.activity.readAt);
  if (tookActivity) {
    const signature = activitySignatureOf(activity);
    moved = !!held.signature && signature !== held.signature;
    // The flag is settled by the bar's own read, so it may lag a read behind: running items keep the pace.
    next = { ...next, activity, signature, activityReadAt: now, running: next.running || runningOf(activity) };
  }
  return { held: next, moved, changed: refreshesFor(pathname, changes.changed), tookActivity };
}

/** How long the bar says the user can leave, after they started something; the poll stays fast as long. */
export const ANNOUNCE_MS = 12_000;
/** After the user started something, the poll waits for their own page read this long at most, then reads. */
export const ANNOUNCE_READ_WAIT_MS = 2_000;
/** The answers no read can change until the page is read again; anything else is tried again, backing off. */
const FINAL_ERRORS = new Set(['SIGNED_OUT', 'NOT_FOUND']);
/**
 * How long one read may take: past it the read is `'late'` and the poll goes on at its pace, its answer dropped. A
 * server action sent while the router moves to another page can be left without an answer, which would hold the poll
 * for good. Each late read is logged with how many came in a row: reads that keep running late mean the router still
 * holds the unanswered one, which only a move to another page clears: from the second late read in a row the poll
 * backs off, as on a failure, so the reads it queues behind that one stay few.
 */
export const CHANGES_READ_LIMIT_MS = 20_000;
/** A read past its limit. */
const LATE = Symbol('late');

/** `read`'s answer, or `LATE` past `ms`. */
function withinLimit<T>(read: Promise<T>, ms: number): Promise<T | typeof LATE> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<typeof LATE>((resolve) => {
    timer = setTimeout(() => resolve(LATE), ms);
  });
  return Promise.race([read, late]).finally(() => clearTimeout(timer));
}

export type ChangesSessionDeps = {
  read: (
    since: string | null,
    ask: { activity: boolean; needsYou: boolean },
  ) => Promise<ContributeActionResult<ContributeChangesRead | null>>;
  /** The page reads itself again. */
  refresh: () => void;
  /** The parts that follow the poll hear what moved. */
  emit: (changed: readonly ContributeChangeArea[]) => void;
  /** The work in progress the bar shows. */
  showActivity: (activity: ContributeActivityFieldsFragment | null) => void;
  /** The count of what needs the user, read with the changes (null: the API does not answer it). */
  showNeedsYou?: (count: number | null) => void;
  pathname: () => string;
  /** A page waits on something soon (the bus's holds). */
  held?: () => boolean;
  now?: () => number;
};

/**
 * The one poll's state and its reads, apart from React: `tick` is one read and what it does, `cadence` the pace it
 * asks for, `takePage` a newer read of the page (after a poll or the user's own write), `announce` the user starting
 * something long. A read in flight while the page was read again keeps the page's version when it is not older, and
 * reads nothing again for areas the page already shows. `stop` makes a read still in flight do nothing.
 */
export function createChangesSession(
  version: string | null,
  activity: ContributeActivityFieldsFragment | null,
  deps: ChangesSessionDeps,
) {
  const now = deps.now ?? Date.now;
  let held = heldOf(version, activity, now());
  let announcedUntil = 0;
  let awaitingPage = false;
  let active = true;
  let lateInRow = 0;

  return {
    async tick(): Promise<ChangesTick> {
      const at = now();
      const sent = held.version;
      const withActivity = readsActivity({
        activity: held.activity,
        running: held.running || at < announcedUntil,
        waitingReadDue: at - held.activityReadAt >= ACTIVITY_WAITING_READ_MS,
        runsReadDue: at - held.activityReadAt >= ACTIVITY_RUNS_READ_MS,
      });
      const result = await withinLimit(
        deps.read(sent, { activity: withActivity, needsYou: false }),
        CHANGES_READ_LIMIT_MS,
      );
      if (!active) return 'stop';
      if (result === LATE) {
        lateInRow += 1;
        console.warn(
          `Workspace poll: a read had no answer in ${CHANGES_READ_LIMIT_MS / 1000} s (${lateInRow} in a row)`,
        );
        return lateInRow >= 2 ? 'failed' : 'late';
      }
      lateInRow = 0;
      if (!result.ok) return FINAL_ERRORS.has(result.error) ? 'stop' : 'failed';
      if (!result.data) return 'stop';
      const page = held.version !== sent ? held.version : null;
      const step = afterChangesRead(held, result.data, deps.pathname(), at);
      held = step.held;
      let changed = step.changed;
      if (page && !takesVersion(result.data.changes.version, page)) {
        // The page was read again while this read ran, at a version as new: it shows what this read names.
        held = { ...held, version: page };
        changed = false;
      }
      if (step.tookActivity) deps.showActivity(result.data.activity ?? null);
      if (result.data.needsYou !== undefined) deps.showNeedsYou?.(result.data.needsYou);
      deps.emit(result.data.changes.changed);
      if (step.moved || changed) deps.refresh();
      return 'ok';
    },
    cadence(): ChangesCadence {
      return held.running || deps.held?.() || now() < announcedUntil ? 'fast' : 'normal';
    },
    /** A newer read of the page: its version (and work) taken. True when a read waits on it (`announce`). */
    takePage(pageVersion: string | null, pageActivity: ContributeActivityFieldsFragment | null): boolean {
      if (pageActivity && !(held.activity && pageActivity.readAt <= held.activity.readAt)) {
        held = {
          ...held,
          activity: pageActivity,
          signature: activitySignatureOf(pageActivity),
          running: held.running || runningOf(pageActivity),
          activityReadAt: now(),
        };
        deps.showActivity(pageActivity);
      }
      if (!takesVersion(pageVersion, held.version)) return false;
      held = { ...held, version: pageVersion };
      const waited = awaitingPage;
      awaitingPage = false;
      return waited;
    },
    /** The user started something long: fast for a while; the next read waits for their own page read. */
    announce(): void {
      announcedUntil = now() + ANNOUNCE_MS;
      awaitingPage = true;
    },
    /** The wait for the user's page read is over (`ANNOUNCE_READ_WAIT_MS`): true when the read should go now. */
    announceWaited(): boolean {
      const waited = awaitingPage;
      awaitingPage = false;
      return waited;
    },
    stop(): void {
      active = false;
    },
  };
}

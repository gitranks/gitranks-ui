'use client';

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';

import { PACKAGE_REFRESH_LABELS, PACKAGE_REFRESH_TOASTS } from '../utils/package-refresh-messages';
import { reloadWithPullNote, showKeptPullNote } from '@/components/shared/refresh/pull-note';
import { fillTime, REFRESH_TOASTS } from '@/components/shared/refresh/refresh-messages';
import { offerTokenSignIn } from '@/components/shared/refresh/token-sign-in';
import { packageApiPath } from '@/lib/packages/package-params';
import type { PackageRefreshResult, PackageRefreshStatus } from '@/lib/packages/package-refresh.types';
import type { RegistryId } from '@/lib/packages/registries';
import { timeLeftUntil } from '@/utils/format-time-left';

/**
 * A refresh being waited for: when the wait started (the press, for one started here), the last update the page shows,
 * who started it, and how many checks found it still under way.
 */
type Waiting = { since: number; lastUpdatedAt: string | null; startedHere: boolean; checks: number };

/** Between checks of a refresh this visitor started. */
const CHECK_INTERVAL = 10_000;
/** Between checks of one only shown running: slower and slower, as nobody here waits for it. */
const WATCH_INTERVALS = [10_000, 20_000, 40_000];
const WAIT_TIMEOUT = 10 * 60 * 1_000;
/** An update this long before the press still counts as its own: the browser's clock and the API's may differ. */
const CLOCK_SLACK = 5 * 60_000;

const delayOf = ({ startedHere, checks }: Waiting) =>
  startedHere ? CHECK_INTERVAL : WATCH_INTERVALS[Math.min(checks, WATCH_INTERVALS.length - 1)];

/**
 * Whether the status shows a refresh landed since the wait began: an update other than the page's and, for one
 * started here, one made after the press (an older one would be a refresh that failed today saying "Updated").
 */
function landedSince(state: PackageRefreshStatus, waiting: Waiting): boolean {
  if (!state.lastUpdatedAt || state.lastUpdatedAt === waiting.lastUpdatedAt) {
    return false;
  }
  return !waiting.startedHere || new Date(state.lastUpdatedAt).getTime() >= waiting.since - CLOCK_SLACK;
}

/** The page's note key: a package's, never a repository's (no GitHub owner holds `:`). */
const noteOwnerOf = (registry: RegistryId) => `package:${registry}`;

type PackageRefreshOptions = {
  registry: RegistryId;
  name: string;
  /** The last update the page shows. */
  lastUpdatedAt?: string | null;
  /** A refresh was under way when the page was drawn. */
  refreshRunning: boolean;
  /** The page holds a session signed in with the visitor's own token: once it ends, that sign-in is offered again. */
  tokenSession: boolean;
  openDialog: (kind: 'deal' | 'starStep' | 'blocked', until?: string) => void;
  /** Closes every dialog: a press starts without one. */
  closeDialogs: () => void;
};

/**
 * A package's refresh for this visitor: a press, and the wait for one under way. Its wait is its own, not
 * `useRefreshWatch`: it goes by the clock rather than counted ticks, slows down for a refresh nobody here started, and
 * aborts its read when the page goes.
 */
export function usePackageRefresh({
  registry,
  name,
  lastUpdatedAt = null,
  refreshRunning,
  tokenSession,
  openDialog,
  closeDialogs,
}: PackageRefreshOptions) {
  const url = packageApiPath(registry, name, 'refresh');
  const [checking, setChecking] = useState(false);
  const [waiting, setWaiting] = useState<Waiting | null>(null);
  const [reloading, setReloading] = useState(false);

  // A press while one is only watched makes it this visitor's: checked from the press, at the quick pace.
  const startWaiting = useCallback(
    (startedHere: boolean) =>
      setWaiting((prev) =>
        prev && (prev.startedHere || !startedHere)
          ? prev
          : { since: Date.now(), lastUpdatedAt, startedHere, checks: 0 },
      ),
    [lastUpdatedAt],
  );

  // The note a refresh left before the reload stays until the visitor closes it.
  useEffect(() => {
    showKeptPullNote(noteOwnerOf(registry), name, (note, options) => toast.success(note, options), Date.now());
  }, [registry, name]);

  // A refresh shown running on the page: anyone waits for it.
  useEffect(() => {
    if (refreshRunning) {
      startWaiting(false);
    }
  }, [refreshRunning, startWaiting]);

  const reloadWithNote = useCallback(
    (note: string | null) => {
      setReloading(true);
      reloadWithPullNote(noteOwnerOf(registry), name, note, () => window.location.reload(), Date.now());
    },
    [registry, name],
  );

  // One check at a time, after a pause; an unmount or a move to another page aborts it, and nothing reloads after.
  useEffect(() => {
    if (!waiting || reloading) {
      return;
    }
    let live = true;
    const controller = new AbortController();

    const check = async () => {
      if (Date.now() - waiting.since >= WAIT_TIMEOUT) {
        if (waiting.startedHere) {
          toast.info(PACKAGE_REFRESH_TOASTS.timedOut);
        }
        setWaiting(null);
        return;
      }
      let state: PackageRefreshStatus | null = null;
      try {
        const res = await fetch(url, { cache: 'no-store', signal: controller.signal });
        state = res.ok ? ((await res.json()) as PackageRefreshStatus) : null;
      } catch {
        // Aborted, or asked again at the next check.
      }
      if (!live) {
        return;
      }
      if (!state || state.running) {
        setWaiting((current) => current && { ...current, checks: current.checks + 1 });
        return;
      }
      if (landedSince(state, waiting)) {
        // The status read expired the cached page, so a reload shows the new numbers.
        const note = state.dependentsChecked
          ? PACKAGE_REFRESH_TOASTS.refreshed
          : PACKAGE_REFRESH_TOASTS.refreshedPartly;
        reloadWithNote(waiting.startedHere ? note : null);
        return;
      }
      // Nothing runs and nothing landed: the refresh ended without an update. One this visitor started reloads the
      // page once, without a note, so a name the registry turned out not to have shows as not found.
      if (waiting.startedHere) {
        reloadWithNote(null);
        return;
      }
      setWaiting(null);
    };

    const timer = setTimeout(() => void check(), delayOf(waiting));
    return () => {
      live = false;
      controller.abort();
      clearTimeout(timer);
    };
  }, [waiting, reloading, url, reloadWithNote]);

  /** "Refresh now": the package's own refresh of the day, for a signed-in visitor. */
  const refreshNow = async () => {
    closeDialogs();
    setChecking(true);
    try {
      const res = await fetch(url, { method: 'POST' });
      if (!res.ok) {
        if (res.status === 401 && tokenSession) {
          offerTokenSignIn();
        } else if (res.status === 401) {
          openDialog('deal');
        } else if (res.status === 410) {
          toast.error(REFRESH_TOASTS.removed);
        } else if (res.status === 404) {
          toast.info(PACKAGE_REFRESH_TOASTS.unknown);
        } else {
          toast.error(REFRESH_TOASTS.checkFailed);
        }
        return;
      }

      const result = (await res.json()) as PackageRefreshResult;
      switch (result.status) {
        case 'started':
          toast.success(PACKAGE_REFRESH_TOASTS.started);
          startWaiting(true);
          break;
        case 'running':
          startWaiting(true);
          break;
        case 'queued':
          toast.success(PACKAGE_REFRESH_TOASTS.queued);
          break;
        case 'up_to_date':
          toast.info(PACKAGE_REFRESH_TOASTS.upToDate);
          break;
        case 'used':
          toast.info(fillTime(PACKAGE_REFRESH_TOASTS.used, timeLeftUntil(result.nextAt)));
          break;
        case 'not_starred':
          openDialog('starStep');
          break;
        case 'blocked':
          openDialog('blocked', result.until);
          break;
        case 'busy':
          toast.info(REFRESH_TOASTS.busy);
          break;
        case 'unknown':
          toast.info(PACKAGE_REFRESH_TOASTS.unknown);
          break;
      }
    } catch {
      toast.error(REFRESH_TOASTS.checkFailed);
    } finally {
      setChecking(false);
    }
  };

  return {
    checking,
    /** What the button says while the wait or a reload runs. */
    waitLabel: reloading ? 'Reloading…' : waiting ? PACKAGE_REFRESH_LABELS.refreshing : null,
    startWaiting,
    refreshNow,
  };
}

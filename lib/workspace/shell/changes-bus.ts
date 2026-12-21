import type { ContributeActivityFieldsFragment } from '@/lib/workspace/graphql/activity.generated';
import type { ContributeChangeArea } from '@/types/generated/graphql';

/**
 * Between the one poll (in the tabs, `ChangesProvider`) and the parts of the page that follow it: the page is a sibling
 * of the tabs in the layout, so no React context reaches it. One tab, one bus.
 */

type Listener = (changed: readonly ContributeChangeArea[]) => void;

const listeners = new Set<Listener>();
let fastHolds = 0;
let wake: (() => void) | null = null;

/** Hears every poll that named a change; returns the unsubscribe. */
export function onContributeChanges(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The poll's side: tells the listeners what moved. */
export function emitContributeChanges(changed: readonly ContributeChangeArea[]): void {
  if (!changed.length) return;
  for (const listener of [...listeners]) listener(changed);
}

/**
 * A page waiting on something that comes soon (the first picks ranked): the poll goes fast, and reads at once, until
 * the release. Returns the release, which counts once however often it is called.
 */
export function holdFastChanges(): () => void {
  fastHolds += 1;
  wake?.();
  let released = false;
  return () => {
    if (released) return;
    released = true;
    fastHolds -= 1;
  };
}

export const fastChangesHeld = () => fastHolds > 0;

/** Whether the one poll runs in this tab (it does under the tabs, once the user is onboarded). */
export const changesPollRunning = () => wake !== null;

/** A poll that stands by (`WorkspaceLive`'s): how to stop it when the tabs' own poll starts. */
let standby: { readNow: () => void; stop: () => void } | null = null;

/**
 * The poll's read-now, called when a page starts holding it fast. One poll runs in a tab: the tabs' poll stops one that
 * stood by (`stop`) before it takes its place.
 */
export function setChangesWake(readNow: () => void, standing?: { stop: () => void }): void {
  if (!standing && standby) {
    const { stop } = standby;
    standby = null;
    stop();
  }
  wake = readNow;
  if (standing) standby = { readNow, stop: standing.stop };
}

/** The poll stopped: its read-now goes, unless another poll's took its place. */
export function clearChangesWake(readNow: () => void): void {
  if (wake === readNow) wake = null;
  if (standby?.readNow === readNow) standby = null;
}

type ActivityListener = () => void;

const activityListeners = new Set<ActivityListener>();
let latestActivity: ContributeActivityFieldsFragment | null = null;

/** The poll's side: the work in progress it last read (the agent runs the page's parts show). */
export function publishContributeActivity(activity: ContributeActivityFieldsFragment | null): void {
  if (activity === latestActivity) return;
  latestActivity = activity;
  for (const listener of [...activityListeners]) listener();
}

/** Hears every new read of the work in progress (`useSyncExternalStore`'s subscribe); returns the unsubscribe. */
export function onContributeActivity(listener: ActivityListener): () => void {
  activityListeners.add(listener);
  return () => {
    activityListeners.delete(listener);
  };
}

/** The work in progress the poll last read; null before its first. */
export const contributeActivitySnapshot = () => latestActivity;

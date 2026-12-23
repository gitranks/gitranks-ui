import type { FollowChannel, FollowEvents, FollowFailure, FollowPackage, FollowRow } from './follow.types';
import type { FollowCall } from './follow-client';
import { packageKeyOf } from '@/lib/packages/registries';

// The signed-in viewer's follows as the slot and its dialog read them. Only an active follow counts: a removed one is
// kept a while only for Undo.

/** Every switch on: what a first follow asks for unless the person turns one off. */
export const ALL_EVENTS: FollowEvents = { notable: true, digest: true, milestones: true };

/** The package of a follow or of an answer, as `packageKeyOf` spells it. */
const rowKeyOf = ({ package: { registry, name } }: Pick<FollowRow, 'package'>) => `${registry}/${name}`;

const inSlot = (packages: readonly FollowPackage[]) => {
  const keys = new Set(packages.map(packageKeyOf));
  return (row: FollowRow) => row.status === 'active' && keys.has(rowKeyOf(row));
};

/** The active follows of the slot's packages. */
export const activeFollowsOf = (packages: readonly FollowPackage[], follows: readonly FollowRow[]) =>
  follows.filter(inSlot(packages));

/** Whether every package of the slot is followed on the channel (any channel when none is named). */
export function followsAll(packages: readonly FollowPackage[], follows: readonly FollowRow[], channel?: FollowChannel) {
  const active = activeFollowsOf(packages, follows).filter((row) => !channel || row.channel === channel);
  const followed = new Set(active.map(rowKeyOf));
  return packages.length > 0 && packages.every((pkg) => followed.has(packageKeyOf(pkg)));
}

/** How many of the slot's packages a channel follows: some, not all. */
export type FollowPart = { followed: number; total: number };

/** The part of the slot followed on the channel; null when none of it is, or all of it. */
export function followedPart(
  packages: readonly FollowPackage[],
  follows: readonly FollowRow[],
  channel: FollowChannel,
): FollowPart | null {
  const active = activeFollowsOf(packages, follows).filter((row) => row.channel === channel);
  const followed = new Set(active.map(rowKeyOf)).size;
  const total = new Set(packages.map(packageKeyOf)).size;
  return followed > 0 && followed < total ? { followed, total } : null;
}

/** The switches the dialog starts from: those of the viewer's first active follow of the slot, or every one on. */
export function startingEvents(packages: readonly FollowPackage[], follows: readonly FollowRow[]): FollowEvents {
  const first = activeFollowsOf(packages, follows)[0];
  return first ? { ...first.events } : { ...ALL_EVENTS };
}

export const sameEvents = (a: FollowEvents, b: FollowEvents) =>
  a.notable === b.notable && a.digest === b.digest && a.milestones === b.milestones;

/** What a press on some of the viewer's follows became. */
export type FollowPress = {
  /** All the viewer's follows as they are now. */
  follows: FollowRow[];
  /** The ones the press changed that are still followed. */
  changed: FollowRow[];
  /** The ones not followed any more: removed by this press or before it. */
  ended: FollowRow[];
  /** The ones it did not reach: as they were, to press again for. */
  failed: FollowRow[];
  /** Why: `sign_in` when any answer says the session has ended, as only that asks something of the person. */
  failure: FollowFailure | null;
};

/** What a press on `rows` became, from the answer to each, in their order. A follow answered null is there no more. */
export function pressedFollows(
  follows: readonly FollowRow[],
  rows: readonly FollowRow[],
  answers: readonly FollowCall<FollowRow | null>[],
): FollowPress {
  const press: FollowPress = { follows: [], changed: [], ended: [], failed: [], failure: null };
  const now = new Map<string, FollowRow | null>();
  rows.forEach((row, index) => {
    const answer = answers[index];
    if (!answer.ok) {
      press.failed.push(row);
      if (press.failure !== 'sign_in') press.failure = answer.failure;
      return;
    }
    now.set(row.id, answer.data);
    if (answer.data?.status === 'active') press.changed.push(answer.data);
    else press.ended.push(row);
  });
  press.follows = follows.flatMap((row) => {
    const next = now.get(row.id);
    if (next === undefined) return [row];
    return next ? [next] : [];
  });
  return press;
}

/**
 * A press that saved `events` and then followed too, once the follows were read again: what they are now counts, not
 * what each answer said on the way. A follow the press did not reach may have the switches by now, or be gone; one that
 * was gone may be followed again.
 */
export function pressAsRead(press: FollowPress, read: readonly FollowRow[], events: FollowEvents): FollowPress {
  const active = read.filter((row) => row.status === 'active');
  const byId = new Map(active.map((row) => [row.id, row]));
  const nowOf = (row: FollowRow) => byId.get(row.id);
  const saved = press.failed.flatMap((row) => {
    const now = nowOf(row);
    return now && sameEvents(now.events, events) ? [now] : [];
  });
  const followedAgain = (row: FollowRow) =>
    active.some((now) => now.channel === row.channel && rowKeyOf(now) === rowKeyOf(row));
  return {
    ...press,
    follows: [...read],
    changed: [...press.changed, ...saved],
    ended: [...press.ended, ...press.failed.filter((row) => !nowOf(row))].filter((row) => !followedAgain(row)),
    failed: press.failed.filter((row) => {
      const now = nowOf(row);
      return !!now && !sameEvents(now.events, events);
    }),
  };
}

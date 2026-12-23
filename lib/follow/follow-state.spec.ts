import { describe, expect, it } from 'vitest';

import type { FollowRow } from './follow.types';
import {
  type FollowPress,
  followedPart,
  followsAll,
  pressAsRead,
  pressedFollows,
  startingEvents,
} from './follow-state';

const row = (
  id: string,
  name: string,
  channel: FollowRow['channel'],
  status: FollowRow['status'] = 'active',
): FollowRow => ({
  id,
  channel,
  package: { registry: 'npm', name },
  status,
  events: { notable: true, digest: false, milestones: true },
});
const packages = [
  { registry: 'npm' as const, name: 'a' },
  { registry: 'npm' as const, name: 'b' },
];

describe('the viewer’s follows of a slot', () => {
  it('follow it all only when every package has an active follow', () => {
    expect(followsAll(packages, [row('1', 'a', 'email'), row('2', 'b', 'telegram')])).toBe(true);
    expect(followsAll(packages, [row('1', 'a', 'email'), row('2', 'b', 'telegram')], 'email')).toBe(false);
    expect(followsAll(packages, [row('1', 'a', 'email'), row('2', 'b', 'email', 'removed')])).toBe(false);
    expect(followsAll(packages, [])).toBe(false);
  });

  it('start the switches from the first active follow, or every one on', () => {
    expect(startingEvents(packages, [row('1', 'a', 'email')])).toEqual({
      notable: true,
      digest: false,
      milestones: true,
    });
    expect(startingEvents(packages, [row('1', 'a', 'email', 'removed')])).toEqual({
      notable: true,
      digest: true,
      milestones: true,
    });
  });

  it('say which part of the packages a channel follows, when not all', () => {
    const follows = [row('1', 'a', 'email'), row('2', 'a', 'telegram'), row('3', 'b', 'telegram')];
    expect(followedPart(packages, follows, 'email')).toEqual({ followed: 1, total: 2 });
    expect(followedPart(packages, follows, 'telegram')).toBeNull();
    expect(followedPart(packages, follows, 'whatsapp')).toBeNull();
    // Two chats that follow the same package are one part.
    expect(followedPart(packages, [row('1', 'a', 'telegram'), row('2', 'a', 'telegram')], 'telegram')).toEqual({
      followed: 1,
      total: 2,
    });
  });

  it('after a press: each answer in place by id, a follow that is gone left out, a failed one as it was', () => {
    const rows = [row('1', 'a', 'email'), row('2', 'b', 'email'), row('3', 'a', 'telegram'), row('4', 'b', 'telegram')];
    const other = row('5', 'a', 'whatsapp');
    const changed = { ...rows[0], events: { notable: false, digest: true, milestones: true } };
    const removed = row('2', 'b', 'email', 'removed');
    expect(
      pressedFollows([other, ...rows], rows, [
        { ok: true, data: changed },
        { ok: true, data: removed },
        { ok: true, data: null },
        { ok: false, failure: 'failed' },
      ]),
    ).toEqual({
      follows: [other, changed, removed, rows[3]],
      changed: [changed],
      ended: [rows[1], rows[2]],
      failed: [rows[3]],
      failure: 'failed',
    });
  });

  it('counts packages of the same name in two registries as two', () => {
    const both = [
      { registry: 'npm' as const, name: 'a' },
      { registry: 'pypi' as const, name: 'a' },
    ];
    expect(followsAll(both, [row('1', 'a', 'email')], 'email')).toBe(false);
    expect(followedPart(both, [row('1', 'a', 'email')], 'email')).toEqual({ followed: 1, total: 2 });
  });

  it('keeps an ended session as the reason, whatever else failed', () => {
    const rows = [row('1', 'a', 'email'), row('2', 'b', 'email')];
    const ended = { ok: false, failure: 'sign_in' } as const;
    const failed = { ok: false, failure: 'failed' } as const;
    expect(pressedFollows(rows, rows, [ended, failed]).failure).toBe('sign_in');
    expect(pressedFollows(rows, rows, [failed, ended]).failure).toBe('sign_in');
  });

  it('once read again, counts each follow by what it is now', () => {
    const old = { notable: true, digest: false, milestones: true };
    const chosen = { notable: true, digest: true, milestones: true };
    const [updated, left, gone, again] = [
      row('1', 'a', 'email'),
      row('2', 'b', 'email'),
      row('3', 'a', 'telegram'),
      row('4', 'b', 'telegram'),
    ];
    const read = [
      { ...updated, events: chosen },
      { ...left, events: old },
      { ...again, id: '5', events: chosen },
    ];
    const press: FollowPress = {
      follows: [],
      changed: [],
      ended: [again],
      failed: [updated, left, gone],
      failure: 'failed',
    };
    expect(pressAsRead(press, read, chosen)).toEqual({
      follows: read,
      changed: [read[0]],
      ended: [gone],
      failed: [left],
      failure: 'failed',
    });
  });
});

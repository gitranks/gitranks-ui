'use client';

import { useEffect, useState } from 'react';

import type { FollowDialogBodyProps, FollowDialogProps, FollowLoaded, FollowRowProblem } from './follow-dialog.types';
import type { FollowChannel, FollowChannelsView, FollowEvents, FollowRow } from '@/lib/follow/follow.types';
import { fetchFollowChannels, fetchFollowState, postFollowChange, postFollowStart } from '@/lib/follow/follow-client';
import { type FollowOutcomeView, failureView, outcomeView, savedView, unfollowProblem } from '@/lib/follow/follow-copy';
import {
  activeFollowsOf,
  type FollowPress,
  followedPart,
  followsAll,
  pressAsRead,
  pressedFollows,
  sameEvents,
  startingEvents,
} from '@/lib/follow/follow-state';

/**
 * The channels a press of Follow starts on by default: email at a signed-in viewer's verified address, and a chat the
 * viewer's account already has. Not a channel that follows any of the packages already: following the rest there takes
 * a tick, so a press never brings back what the person unfollowed.
 */
function startingChannels(view: FollowChannelsView, existing: readonly FollowRow[]): Set<FollowChannel> {
  return new Set(
    view.channels
      .filter((option) => option.open && !existing.some((row) => row.channel === option.channel))
      .filter((option) => (option.channel === 'email' ? !!view.verifiedEmail : option.linked === true))
      .map((option) => option.channel),
  );
}

/**
 * The Follow dialog's state: what each opening starts from, and what a press sends. It answers what the dialog's body
 * draws, all but the way out: closing and the sign-in are the dialog's.
 */
export function useFollowDialog({
  open,
  packages,
  label,
  login,
  follows,
  onFollowsChange,
}: Omit<FollowDialogProps, 'onOpenChange'>): Omit<FollowDialogBodyProps, 'close' | 'onSignIn'> {
  const [loaded, setLoaded] = useState<FollowLoaded>(null);
  const [events, setEvents] = useState<FollowEvents>(() => startingEvents(packages, follows));
  const [selected, setSelected] = useState<Set<FollowChannel>>(new Set());
  const [emailOpen, setEmailOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [outcome, setOutcome] = useState<FollowOutcomeView | null>(null);
  const [rowProblem, setRowProblem] = useState<FollowRowProblem | null>(null);
  // The person changed a switch or a channel: follows that arrive late no longer reset the form.
  const [touched, setTouched] = useState(false);
  const one = packages.length === 1 ? packages[0] : null;
  const existing = login ? activeFollowsOf(packages, follows) : [];
  const followed = (channel: FollowChannel) => !!login && followsAll(packages, follows, channel);

  // Each opening starts afresh: the channels asked again, the switches from the viewer's follows.
  // biome-ignore lint/correctness/useExhaustiveDependencies: read once per opening, not at every change of a follow.
  useEffect(() => {
    if (!open) return;
    setLoaded(null);
    setOutcome(null);
    setRowProblem(null);
    setEmailOpen(false);
    setTouched(false);
    setEvents(startingEvents(packages, follows));
    let live = true;
    fetchFollowChannels(one).then((answer) => {
      if (live) setLoaded(answer);
    });
    return () => {
      live = false;
    };
  }, [open]);

  // The channels that start on, once they are read: from the follows as they are then, which may have come meanwhile.
  // biome-ignore lint/correctness/useExhaustiveDependencies: once per read; a later change of the follows is below.
  useEffect(() => {
    if (loaded) setSelected(loaded.ok ? startingChannels(loaded.data, existing) : new Set());
  }, [loaded]);

  // Follows read after the dialog opened (a press before the slot's read answered): the form starts from them, unless
  // the person already changed it.
  // biome-ignore lint/correctness/useExhaustiveDependencies: only a change of the follows re-seeds the form.
  useEffect(() => {
    if (!open || touched) return;
    setEvents(startingEvents(packages, follows));
    if (loaded?.ok) setSelected(startingChannels(loaded.data, existing));
  }, [follows]);

  const options = loaded?.ok ? loaded.data.channels.filter((option) => option.open) : [];
  const verifiedEmail = loaded?.ok ? loaded.data.verifiedEmail : null;
  // A channel followed already is never started again: its row offers Unfollow.
  const newChannels = options
    .map(({ channel }) => channel)
    .filter((channel) => selected.has(channel) && !followed(channel));
  // The follows a press saves the switches on: not those that have them already, saved by an earlier press or before.
  const toSave = existing.filter((row) => !sameEvents(row.events, events));
  const eventsChanged = toSave.length > 0;
  const anyEvent = events.notable || events.digest || events.milestones;
  const canSubmit = !sending && anyEvent && (newChannels.length > 0 || eventsChanged);

  const toggle = (channel: FollowChannel, on: boolean) => {
    setTouched(true);
    setSelected((now) => {
      const next = new Set(now);
      if (on) next.add(channel);
      else next.delete(channel);
      return next;
    });
  };

  /** The viewer's follows again, after a press changed them: the slot then shows "Following". Null when not read. */
  const refreshFollows = async () => {
    if (!login) return null;
    const answer = await fetchFollowState(packages);
    if (!answer.ok) return null;
    onFollowsChange(answer.data);
    return answer.data;
  };

  const unfollow = async (channel: FollowChannel) => {
    setSending(true);
    setRowProblem(null);
    const rows = existing.filter((row) => row.channel === channel);
    const answers = await Promise.all(rows.map((row) => postFollowChange({ followId: row.id, remove: true })));
    const press = pressedFollows(follows, rows, answers);
    onFollowsChange(press.follows);
    const problem = unfollowProblem(channel, press, packages);
    if (problem) setRowProblem({ channel, text: problem });
    // Off also when a part is still followed: a press of Follow would bring back what was just removed.
    toggle(channel, false);
    setSending(false);
  };

  const submit = async () => {
    setSending(true);
    setRowProblem(null);
    let saved: FollowPress | null = null;
    let started: FollowOutcomeView | null = null;

    if (eventsChanged) {
      const answers = await Promise.all(toSave.map((row) => postFollowChange({ followId: row.id, events })));
      saved = pressedFollows(follows, toSave, answers);
      onFollowsChange(saved.follows);
    }

    if (newChannels.length > 0) {
      const answer = await postFollowStart({ packages, events, channels: newChannels });
      started = answer.ok ? outcomeView(answer.data, label, verifiedEmail) : failureView(answer.failure);
      const read = await refreshFollows();
      if (saved && read) {
        saved = pressAsRead(saved, read, events);
      } else if (saved && answer.ok) {
        // Not read again: a channel this press also followed on has said what became of it, and nothing more is known.
        const other = (row: FollowRow) => !newChannels.includes(row.channel);
        saved = { ...saved, ended: saved.ended.filter(other), failed: saved.failed.filter(other) };
      }
    }

    // What was followed comes first, and gives the title.
    const views = [started, saved && savedView(saved, label, events)].filter((view) => view !== null);
    setOutcome({ title: views[0].title, notes: views.flatMap((view) => view.notes) });
    setSending(false);
  };

  return {
    outcome,
    onBack: () => setOutcome(null),
    loaded,
    oneNumbers: !!one,
    events,
    onEvents: (next) => {
      setTouched(true);
      setEvents(next);
    },
    signedIn: !!login,
    selected,
    followed,
    partOf: (channel) => (login ? followedPart(packages, follows, channel) : null),
    emailOpen,
    onEmailOpen: setEmailOpen,
    sending,
    canSubmit,
    saveOnly: newChannels.length === 0 && eventsChanged,
    rowProblem,
    onToggle: toggle,
    onUnfollow: unfollow,
    onSubmit: submit,
  };
}

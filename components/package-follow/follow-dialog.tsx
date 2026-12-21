'use client';

import { signIn } from 'next-auth/react';
import { useEffect, useState } from 'react';

import type { FollowLoaded } from './follow-dialog.types';
import { FollowDialogBody } from './follow-dialog-body';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { IDENTITY_PROVIDER } from '@/lib/auth/auth-providers';
import type {
  FollowChannel,
  FollowChannelsView,
  FollowEvents,
  FollowPackage,
  FollowRow,
} from '@/lib/follow/follow.types';
import { fetchFollowChannels, fetchFollowState, postFollowChange, postFollowStart } from '@/lib/follow/follow-client';
import {
  CHANNEL_LABELS,
  FOLLOW_DIALOG_LEAD,
  type FollowNote,
  type FollowOutcomeView,
  failureView,
  outcomeView,
} from '@/lib/follow/follow-copy';
import { followReturnPathOf } from '@/lib/follow/follow-return';
import { activeFollowsOf, followsAll, sameEvents, startingEvents, withChanged } from '@/lib/follow/follow-state';

export type FollowDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  packages: FollowPackage[];
  label: string;
  /** The signed-in viewer; undefined for a visitor. */
  login?: string;
  /** The signed-in viewer's follows of the packages, as the slot read them. */
  follows: FollowRow[];
  onFollowsChange: (follows: FollowRow[]) => void;
};

/**
 * The channels a press of Follow starts on by default: email at a signed-in viewer's verified address, and a chat the
 * viewer's account already has.
 */
function startingChannels(view: FollowChannelsView, followed: (channel: FollowChannel) => boolean): Set<FollowChannel> {
  return new Set(
    view.channels
      .filter((option) => option.open && !followed(option.channel))
      .filter((option) => (option.channel === 'email' ? !!view.verifiedEmail : option.linked === true))
      .map((option) => option.channel),
  );
}

/**
 * The GitHub sign-in, back to this page with this slot's dialog open again (`followReturnPathOf`). Signed in already,
 * it reads the account's verified email again.
 */
function signInForEmail(label: string) {
  return signIn(IDENTITY_PROVIDER, { redirectTo: followReturnPathOf(window.location.href, label) });
}

/**
 * The Follow dialog: what to send (three switches), where (a row per channel open to this viewer), and Follow. Email
 * goes only to a signed-in viewer's GitHub-verified address: a visitor's Connect opens the Email row in place with why
 * and the GitHub sign-in, which brings them back here with the dialog open. Chats work signed out too; a signed-in
 * viewer's account's chats follow at once, and the channels they already follow on show "Following" with Unfollow.
 * After the press it says what became of each channel: followed, a chat to open, or why not.
 */
export function FollowDialog({
  open,
  onOpenChange,
  packages,
  label,
  login,
  follows,
  onFollowsChange,
}: Readonly<FollowDialogProps>) {
  const [loaded, setLoaded] = useState<FollowLoaded>(null);
  const [events, setEvents] = useState<FollowEvents>(() => startingEvents(packages, follows));
  const [selected, setSelected] = useState<Set<FollowChannel>>(new Set());
  const [emailOpen, setEmailOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [outcome, setOutcome] = useState<FollowOutcomeView | null>(null);
  const [rowProblem, setRowProblem] = useState<string | null>(null);
  // The person changed a switch or a channel: follows that arrive late no longer reset the form.
  const [touched, setTouched] = useState(false);
  const one = packages.length === 1 ? packages[0] : null;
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
      if (!live) return;
      setLoaded(answer);
      setSelected(answer.ok ? startingChannels(answer.data, followed) : new Set());
    });
    return () => {
      live = false;
    };
  }, [open]);

  // Follows read after the dialog opened (a press before the slot's read answered): the form starts from them, unless
  // the person already changed it.
  // biome-ignore lint/correctness/useExhaustiveDependencies: only a change of the follows re-seeds the form.
  useEffect(() => {
    if (!open || touched) return;
    setEvents(startingEvents(packages, follows));
    if (loaded?.ok) setSelected(startingChannels(loaded.data, followed));
  }, [follows]);

  const options = loaded?.ok ? loaded.data.channels.filter((option) => option.open) : [];
  const verifiedEmail = loaded?.ok ? loaded.data.verifiedEmail : null;
  const existing = login ? activeFollowsOf(packages, follows) : [];
  // A channel followed already is never started again: its row offers Unfollow.
  const newChannels = options
    .map(({ channel }) => channel)
    .filter((channel) => selected.has(channel) && !followed(channel));
  const eventsChanged = existing.length > 0 && existing.some((row) => !sameEvents(row.events, events));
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

  /** The viewer's follows again, after a press changed them: the slot then shows "Following". */
  const refreshFollows = async () => {
    if (!login) return;
    const answer = await fetchFollowState(packages);
    if (answer.ok) onFollowsChange(answer.data);
  };

  const unfollow = async (channel: FollowChannel) => {
    setSending(true);
    setRowProblem(null);
    const rows = existing.filter((row) => row.channel === channel);
    const answers = await Promise.all(rows.map((row) => postFollowChange({ followId: row.id, remove: true })));
    const changed = answers.flatMap((answer) => (answer.ok && answer.data ? [answer.data] : []));
    onFollowsChange(withChanged(follows, changed));
    if (answers.some((answer) => !answer.ok)) {
      setRowProblem(`Not unfollowed on ${CHANNEL_LABELS[channel]}. Try again in a few minutes.`);
    } else {
      toggle(channel, false);
    }
    setSending(false);
  };

  const submit = async () => {
    setSending(true);
    const notes: FollowNote[] = [];

    if (eventsChanged) {
      const answers = await Promise.all(existing.map((row) => postFollowChange({ followId: row.id, events })));
      const changed = answers.flatMap((answer) => (answer.ok && answer.data ? [answer.data] : []));
      onFollowsChange(withChanged(follows, changed));
      notes.push(
        answers.every((answer) => answer.ok)
          ? { channel: null, tone: 'done', text: 'What we send is updated on the channels you follow on.' }
          : {
              channel: null,
              tone: 'problem',
              text: 'Some of your follows were not updated. Try again in a few minutes.',
            },
      );
    }

    let view: FollowOutcomeView = { title: 'Saved', notes: [] };
    if (newChannels.length > 0) {
      const answer = await postFollowStart({ packages, events, channels: newChannels });
      view = answer.ok ? outcomeView(answer.data, label, verifiedEmail) : failureView(answer.failure);
      await refreshFollows();
    }

    setOutcome({ title: view.title, notes: [...view.notes, ...notes] });
    setSending(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-5 sm:max-w-[520px]">
        <DialogHeader className="text-left">
          <DialogTitle className="text-xl [overflow-wrap:anywhere]">
            {outcome ? outcome.title : `Follow ${label}`}
          </DialogTitle>
          <DialogDescription>{outcome ? label : FOLLOW_DIALOG_LEAD}</DialogDescription>
        </DialogHeader>
        <FollowDialogBody
          close={() => onOpenChange(false)}
          outcome={outcome}
          onBack={() => setOutcome(null)}
          loaded={loaded}
          oneNumbers={!!one}
          events={events}
          onEvents={(next) => {
            setTouched(true);
            setEvents(next);
          }}
          signedIn={!!login}
          selected={selected}
          followed={followed}
          emailOpen={emailOpen}
          onEmailOpen={setEmailOpen}
          sending={sending}
          canSubmit={canSubmit}
          saveOnly={newChannels.length === 0 && eventsChanged}
          rowProblem={rowProblem}
          onToggle={toggle}
          onUnfollow={unfollow}
          onSubmit={submit}
          onSignIn={() => signInForEmail(label)}
        />
      </DialogContent>
    </Dialog>
  );
}

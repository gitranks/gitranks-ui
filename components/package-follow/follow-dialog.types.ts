import type {
  FollowChannel,
  FollowChannelsView,
  FollowEvents,
  FollowFailure,
  FollowPackage,
  FollowRow,
} from '@/lib/follow/follow.types';
import type { FollowOutcomeView } from '@/lib/follow/follow-copy';
import type { FollowPart } from '@/lib/follow/follow-state';

export type FollowLoaded = { ok: true; data: FollowChannelsView } | { ok: false; failure: FollowFailure } | null;

/** What a channel's row says under its buttons after an Unfollow that did not go through. */
export type FollowRowProblem = { channel: FollowChannel; text: string };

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

export type FollowDialogBodyProps = {
  close: () => void;
  outcome: FollowOutcomeView | null;
  onBack: () => void;
  loaded: FollowLoaded;
  /** One package: the first switch says how many of its dependents have 1,000+ stars. */
  oneNumbers: boolean;
  events: FollowEvents;
  onEvents: (events: FollowEvents) => void;
  signedIn: boolean;
  selected: ReadonlySet<FollowChannel>;
  followed: (channel: FollowChannel) => boolean;
  /** The part of the packages the channel follows; null when it follows none or all of them. */
  partOf: (channel: FollowChannel) => FollowPart | null;
  /** A visitor pressed Connect on Email: the row is open with why and the sign-in. */
  emailOpen: boolean;
  onEmailOpen: (open: boolean) => void;
  sending: boolean;
  canSubmit: boolean;
  /** Nothing new to follow, only the switches of existing follows changed: the button says Save. */
  saveOnly: boolean;
  rowProblem: FollowRowProblem | null;
  onToggle: (channel: FollowChannel, on: boolean) => void;
  onUnfollow: (channel: FollowChannel) => void;
  onSubmit: () => void;
  onSignIn: () => Promise<unknown>;
};

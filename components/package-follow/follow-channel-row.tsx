'use client';

import { Check, ExternalLink } from 'lucide-react';
import { type ReactNode, useId, useState } from 'react';
import { SiGithub } from 'react-icons/si';

import { CHANNEL_ICONS } from './channel-icons';
import type { FollowDialogBodyProps } from './follow-dialog.types';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import type { FollowChannelOption } from '@/lib/follow/follow.types';
import {
  CHANNEL_LABELS,
  channelHint,
  EMAIL_SIGN_IN_NOTE,
  EMAIL_SIGN_IN_TEXT,
  EMAIL_UNVERIFIED_HINT,
  EMAIL_UNVERIFIED_TEXT,
  GITHUB_EMAIL_SETTINGS,
} from '@/lib/follow/follow-copy';

type ChannelRowProps = Readonly<FollowDialogBodyProps & { option: FollowChannelOption; verifiedEmail: string | null }>;

/**
 * One channel: its name and state, and On, Connect or Unfollow; the Email row also says why when it needs more. A
 * channel that follows only some of the packages offers both: the rest, and Unfollow for what it follows.
 */
export function ChannelRow({ option, verifiedEmail, ...props }: ChannelRowProps) {
  const { channel } = option;
  const label = CHANNEL_LABELS[channel];
  const selected = props.selected.has(channel);
  const followed = props.followed(channel);
  const part = props.partOf(channel);
  const disabled = props.sending;
  const [signingIn, setSigningIn] = useState(false);
  const moreId = useId();
  const signInButton = (text: string, variant: 'default' | 'outline') => (
    <Button
      type="button"
      size="sm"
      variant={variant}
      disabled={signingIn}
      onClick={() => {
        setSigningIn(true);
        props.onSignIn().catch(() => setSigningIn(false));
      }}
    >
      <SiGithub aria-hidden />
      {text}
    </Button>
  );

  let hint = channelHint(option, followed, verifiedEmail, part);
  let control: ReactNode = null;
  let more: ReactNode = null;

  const connect = (pressed: boolean, onPress: () => void) => (
    <Button type="button" variant="outline" size="sm" aria-pressed={pressed} disabled={disabled} onClick={onPress}>
      {pressed && <Check aria-hidden />}
      Connect
    </Button>
  );
  const onBox = (
    // biome-ignore lint/a11y/noLabelWithoutControl: the checkbox inside is the control.
    <label className="flex items-center gap-2 text-sm">
      <Checkbox
        checked={selected}
        disabled={disabled}
        onCheckedChange={(checked) => props.onToggle(channel, checked === true)}
        aria-label={`${label}: on`}
      />
      On
    </label>
  );

  if (followed) {
    // Nothing more to follow here: Unfollow alone.
  } else if (channel === 'email' && !props.signedIn) {
    // A visitor: the same Connect as the chats, which opens the row in place with why email asks for a sign-in. It
    // opens a part of the row, it connects nothing: `aria-expanded`, no check.
    control = (
      <Button
        type="button"
        variant="outline"
        size="sm"
        aria-expanded={props.emailOpen}
        aria-controls={moreId}
        disabled={disabled}
        onClick={() => props.onEmailOpen(!props.emailOpen)}
      >
        Connect
      </Button>
    );
    if (props.emailOpen) {
      hint = 'Needs a GitHub sign-in';
      more = (
        <div id={moreId} className="flex flex-col gap-3 border-t pt-3">
          <p className="text-sm">{EMAIL_SIGN_IN_TEXT}</p>
          <div className="flex flex-wrap items-center gap-3">
            {signInButton('Sign in with GitHub', 'default')}
            <span className="text-xs text-muted-foreground">{EMAIL_SIGN_IN_NOTE}</span>
          </div>
        </div>
      );
    }
  } else if (channel === 'email' && !verifiedEmail) {
    // Signed in, but the sign-in carried no verified email (none on GitHub, a sign-in from before we read it, or
    // GitHub slow to answer): signing in again reads it again.
    if (!part) hint = EMAIL_UNVERIFIED_HINT;
    control = signInButton('Sign in again', 'outline');
    more = (
      <div className="flex flex-col gap-3 border-t pt-3">
        <p className="text-sm text-muted-foreground">{EMAIL_UNVERIFIED_TEXT}</p>
        <Button asChild variant="link" size="sm" className="self-start px-0">
          <a href={GITHUB_EMAIL_SETTINGS} target="_blank" rel="noopener noreferrer">
            GitHub email settings
            <ExternalLink aria-hidden />
          </a>
        </Button>
      </div>
    );
  } else if (channel !== 'email' && !option.linked) {
    if (selected) hint = `You finish in ${label} after Follow`;
    control = connect(selected, () => props.onToggle(channel, !selected));
  } else {
    control = onBox;
  }

  return (
    <div className="flex flex-col gap-3 rounded-md border p-3" data-channel={channel}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="text-muted-foreground">{CHANNEL_ICONS[channel]}</span>
          <div className="flex min-w-0 flex-col">
            <span className="text-sm font-medium">{label}</span>
            {hint && <span className="text-xs text-muted-foreground [overflow-wrap:anywhere]">{hint}</span>}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1 sm:shrink-0">
          {control}
          {(followed || part) && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={disabled}
              onClick={() => props.onUnfollow(channel)}
            >
              Unfollow
            </Button>
          )}
        </div>
      </div>
      {props.rowProblem?.channel === channel && (
        <p role="alert" className="text-sm text-destructive [overflow-wrap:anywhere]">
          {props.rowProblem.text}
        </p>
      )}
      {more}
    </div>
  );
}

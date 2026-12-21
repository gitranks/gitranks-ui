'use client';

import { Bell } from 'lucide-react';

import { ChannelRow } from './follow-channel-row';
import type { FollowDialogBodyProps } from './follow-dialog.types';
import { OutcomeBody } from './follow-outcome';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { FOLLOW_CHANNELS } from '@/lib/follow/follow.types';
import {
  eventSwitches,
  FOLLOW_DIALOG_NOTE,
  FOLLOW_DIALOG_NOTE_NO_SETTINGS,
  failureView,
} from '@/lib/follow/follow-copy';
import { LINK_PAGES } from '@/lib/link-token/link-token';

/** Where Settings in the small print goes: the email settings page. */
const SETTINGS_PATH = LINK_PAGES.settings;

/** What the dialog shows under its title: the form, or what a press became. Drawn from its props alone. */
export function FollowDialogBody(props: Readonly<FollowDialogBodyProps>) {
  const { close, outcome, onBack, loaded, oneNumbers, events, onEvents, sending, canSubmit, saveOnly } = props;
  if (outcome) {
    return (
      <OutcomeBody
        outcome={outcome}
        onBack={onBack}
        onClose={close}
        backable={outcome.notes.some((note) => note.tone === 'problem')}
      />
    );
  }

  const options = loaded?.ok ? loaded.data.channels.filter((option) => option.open) : [];
  const primaryLabel = saveOnly ? 'Save' : 'Follow';
  return (
    <>
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          What to send
        </legend>
        {eventSwitches(oneNumbers && loaded?.ok ? loaded.data : null).map((item) => (
          // biome-ignore lint/a11y/noLabelWithoutControl: the checkbox inside is the control.
          <label key={item.name} className="flex items-start gap-3 text-sm">
            <Checkbox
              className="mt-0.5"
              checked={events[item.name]}
              onCheckedChange={(checked) => onEvents({ ...events, [item.name]: checked === true })}
            />
            <span className="flex flex-col">
              <span className="font-medium">{item.title}</span>
              <span className="text-xs text-muted-foreground">{item.text}</span>
            </span>
          </label>
        ))}
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Where</legend>
        {loaded === null && <p className="text-sm text-muted-foreground">Loading…</p>}
        {loaded && !loaded.ok && (
          <p className="text-sm text-muted-foreground">{failureView(loaded.failure).notes[0].text}</p>
        )}
        {loaded?.ok && options.length === 0 && (
          <p className="text-sm text-muted-foreground">No channel takes follows right now. Try again later.</p>
        )}
        {loaded?.ok &&
          FOLLOW_CHANNELS.flatMap((channel) => options.filter((option) => option.channel === channel)).map((option) => (
            <ChannelRow key={option.channel} option={option} verifiedEmail={loaded.data.verifiedEmail} {...props} />
          ))}
        {props.rowProblem && <p className="text-sm text-destructive">{props.rowProblem}</p>}
      </fieldset>

      <div className="flex flex-wrap items-center justify-end gap-2">
        <Button type="button" variant="ghost" onClick={close}>
          Cancel
        </Button>
        <Button type="button" onClick={props.onSubmit} disabled={!canSubmit}>
          <Bell aria-hidden />
          {sending ? `${primaryLabel}…` : primaryLabel}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        {loaded?.ok && loaded.data.settingsLink ? (
          <>
            {FOLLOW_DIALOG_NOTE.split('Settings')[0]}
            <a href={SETTINGS_PATH} className="underline underline-offset-2">
              Settings
            </a>
            {FOLLOW_DIALOG_NOTE.split('Settings')[1]}
          </>
        ) : (
          FOLLOW_DIALOG_NOTE_NO_SETTINGS
        )}
      </p>
    </>
  );
}

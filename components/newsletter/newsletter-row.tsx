'use client';

import { Mail } from 'lucide-react';
import { useId, useRef, useState } from 'react';

import { NewsletterConsent } from './newsletter-consent';
import { SettingsRow } from '@/components/workspace/settings/settings-rows';
import type { NewsletterView } from '@/lib/newsletter/newsletter.types';
import { pressSubscribe, pressUnsubscribe } from '@/lib/newsletter/newsletter-client';
import {
  gettingLineOf,
  NEWSLETTER_LATER,
  NEWSLETTER_NO_ADDRESS,
  pausedLineOf,
  subscribeAnswerOf,
} from '@/lib/newsletter/newsletter-copy';

/**
 * "Weekly email" in Settings: subscribed or not, at the account's address with its middle hidden. It changes in place
 * and saves at once; a save that fails moves it back and says why. Without a verified address it cannot be turned on.
 */
export function NewsletterRow({ view }: { view: NewsletterView }) {
  const id = useId();
  const { address } = view;
  const [on, setOn] = useState(view.state === 'subscribed');
  const [paused, setPaused] = useState(view.state === 'paused');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  // Set at once, before the pending state renders, so a quick second change is ignored too.
  const saving = useRef(false);

  const change = async (next: boolean) => {
    if (saving.current) return;
    saving.current = true;
    setOn(next);
    setError(null);
    setPending(true);
    const state = next ? await pressSubscribe('settings') : await pressUnsubscribe();
    saving.current = false;
    setPending(false);
    if (next ? state === 'subscribed' : state === 'unsubscribed' || state === 'none') {
      setPaused(false);
      return;
    }
    setOn(!next);
    setError(next ? subscribeAnswerOf(state as Awaited<ReturnType<typeof pressSubscribe>>) : NEWSLETTER_LATER);
  };

  const line = () => {
    if (!address) return on ? 'You get the weekly email.' : NEWSLETTER_NO_ADDRESS;
    if (on) return gettingLineOf(address);
    return paused ? pausedLineOf(address) : `Not sent. It would go to ${address}.`;
  };

  return (
    <SettingsRow
      icon={Mail}
      title="Weekly email"
      value={
        <>
          <span id={`${id}-line`} className="block text-pretty">
            {line()}
          </span>
          {error ? (
            <span role="alert" className="mt-1 block font-medium text-destructive">
              {error}
            </span>
          ) : null}
          {on ? null : <NewsletterConsent className="mt-1" />}
        </>
      }
      data={{ 'data-email-row': 'weekly-email', 'data-weekly-email': on ? 'on' : 'off' }}
    >
      <label htmlFor={`${id}-switch`} className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm sm:min-h-0">
        <input
          id={`${id}-switch`}
          type="checkbox"
          // biome-ignore lint/a11y/useAriaPropsForRole: a native checkbox: the switch role reads its checked state, so aria-checked would only repeat it.
          role="switch"
          aria-label="Weekly email"
          aria-describedby={`${id}-line`}
          aria-disabled={pending || undefined}
          checked={on}
          disabled={!address && !on}
          onChange={(event) => void change(event.target.checked)}
          className="size-4.5 accent-primary disabled:opacity-60 aria-disabled:opacity-60"
        />
        {/* "On" and "Off" take the same width, so nothing moves when it changes. */}
        <span className="inline-block w-6">{on ? 'On' : 'Off'}</span>
      </label>
    </SettingsRow>
  );
}

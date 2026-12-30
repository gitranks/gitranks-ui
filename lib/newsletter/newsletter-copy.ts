import type { SubscribeState } from './newsletter.types';

/** Where the page about the weekly email, its form and the privacy policy's part about it are. */
export const NEWSLETTER_PATH = '/newsletter';
export const NEWSLETTER_PRIVACY_PATH = '/privacy#newsletter';

/**
 * The consent, under every button that subscribes. A press records which wording was agreed to, so a change of it is
 * a new version, set together with the API's.
 */
export const NEWSLETTER_CONSENT =
  "One email a week with the week's findings from GitRanks. Nothing else is sent to this address. Unsubscribe with one click in any issue. How we handle your address:";

export const NEWSLETTER_LATER = 'Please try again later.';

const ANSWERS: Record<SubscribeState, string> = {
  subscribed: 'Subscribed. The next issue comes on Tuesday.',
  confirm_sent:
    'Check your inbox and your spam folder: we sent a link to confirm. No email? Sign in with GitHub and subscribe with one press.',
  no_email: 'We have no verified email address for you. Type one.',
  invalid: 'This is not an email address we can write to. Check it and try again.',
  limited: 'Please try again tomorrow.',
  full: 'The list is full for now. Please try again later.',
  off: NEWSLETTER_LATER,
};

/** What a form says after a press; null, the press reached nobody. */
export const subscribeAnswerOf = (state: SubscribeState | null): string =>
  (state && ANSWERS[state]) ?? NEWSLETTER_LATER;

/** Emails to the address came back, so none is sent until a new press. */
export const pausedLineOf = (address: string): string =>
  `Emails to ${address} came back, so we stopped sending them. Subscribe to start again.`;

export const gettingLineOf = (address: string): string => `You get the weekly email at ${address}.`;

/** In Settings, with no address GitHub marks verified. */
export const NEWSLETTER_NO_ADDRESS =
  'We have no verified email address for you. Sign in again once GitHub has verified yours.';

import type { JWT } from 'next-auth/jwt';

import { newsletterAudience } from '@/lib/env.public';

/** How long after the first sign-in a person counts as new: the page they land on, not a later visit. */
export const NEW_HERE_MS = 10 * 60 * 1000;

/** What a person's first sign-in leaves in the session, while the weekly email is offered: the one thing that asks. */
export const newHereOf = (isNewUser: boolean | undefined, now: number): Pick<JWT, 'newHereAt'> =>
  isNewUser && newsletterAudience() !== 'off' ? { newHereAt: now } : {};

export const isNewHere = ({ newHereAt }: JWT, now: number): boolean =>
  newHereAt !== undefined && now - newHereAt < NEW_HERE_MS;

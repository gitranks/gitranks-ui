'use client';

import type { Route } from 'next';
import { signIn } from 'next-auth/react';
import { useState } from 'react';

import { reportContributeStep } from '@/components/contribute-click-tracker/contribute-click-tracker';
import { CONTRIBUTE_PROVIDER } from '@/lib/auth/auth-providers';

/**
 * Starts GitHub's consent for pull request access, counted as a step (`contribute_github_grant`); GitHub sends the user
 * back to `returnTo`, or the `to` given.
 */
export function useGrantGithub(returnTo: Route) {
  const [pending, setPending] = useState(false);
  /** `to`: another way back than `returnTo` (Approve's, with the key of what waits in the tab). */
  const grant = (to?: Route | unknown) => {
    setPending(true);
    reportContributeStep('contribute_github_grant');
    // A button's click hands its event: the way back is then `returnTo`.
    const redirectTo = typeof to === 'string' ? to : returnTo;
    signIn(CONTRIBUTE_PROVIDER, { redirectTo }).catch(() => setPending(false));
  };
  return { grant, pending };
}

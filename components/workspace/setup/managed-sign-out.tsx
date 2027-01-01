'use client';

import { LogOut } from 'lucide-react';
import { signIn } from 'next-auth/react';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { IDENTITY_PROVIDER } from '@/lib/auth/auth-providers';
import { signOutHere } from '@/lib/auth/sign-out';

/**
 * Signs out here, then opens GitHub's sign-in with its account picker (GitHub would otherwise sign the same account
 * straight back in), and comes back to this page.
 */
async function signOutAndPick(): Promise<void> {
  const here = `${window.location.pathname}${window.location.search}`;
  await signOutHere({ redirect: false });
  await signIn(IDENTITY_PROVIDER, { redirectTo: here }, { prompt: 'select_account' });
}

/** "Sign out" for a company-managed account, so the person can choose their personal one. */
export function ManagedSignOut({ className }: { className?: string }) {
  return (
    <Button type="button" className={className} onClick={() => void signOutAndPick()} data-managed-sign-out="">
      <LogOut aria-hidden="true" className="size-4" />
      Sign out
    </Button>
  );
}

/** The same as a link in a line of text: "Use another GitHub account". */
export function OtherAccountButton({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <button type="button" className={className} onClick={() => void signOutAndPick()} data-other-account="">
      {children}
    </button>
  );
}
